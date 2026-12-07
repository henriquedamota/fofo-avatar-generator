"""Validate an authored full-kit manifest and optionally verify or build its ZIP."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import sys
from tempfile import NamedTemporaryFile
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile

from PIL import Image

PROFILE = Path(__file__).resolve().parents[1] / "references" / "esh-design-v1.json"


def relative_file(root, name):
    if not isinstance(name, str) or not name or Path(name).is_absolute() or ".." in Path(name).parts:
        raise ValueError(f"Caminho inválido: {name}")
    path = (root / name).resolve(strict=True)
    if not path.is_relative_to(root) or not path.is_file() or not path.stat().st_size:
        raise ValueError(f"Arquivo inválido: {name}")
    return path


def inspect_file(path, rule):
    ext = path.suffix.lower()
    if ext != Path(rule["slot"]).suffix:
        raise ValueError(f"Formato esperado: {Path(rule['slot']).suffix}")
    if ext in (".png", ".webp", ".ico"):
        with Image.open(path) as image:
            if image.format != ext[1:].upper():
                raise ValueError("Conteúdo de imagem incompatível com extensão")
            image.load()
            if "size" in rule and tuple(rule["size"]) != image.size:
                raise ValueError(f"Dimensão {image.size}; esperada {rule['size']}")
            if "width" in rule and image.width != rule["width"]:
                raise ValueError(f"Largura esperada: {rule['width']}")
            if min(image.size) < rule.get("minimumSide", 1):
                raise ValueError("Resolução insuficiente")
            if rule.get("transparent") and image.convert("RGBA").getchannel("A").getextrema() != (0, 255):
                raise ValueError("Figurinha precisa de transparência e figura visível")
    elif ext == ".svg":
        if ElementTree.parse(path).getroot().tag.split("}")[-1] != "svg":
            raise ValueError("SVG inválido")
    elif ext in (".json", ".webmanifest"):
        json.loads(path.read_text())
    elif ext == ".pdf":
        with path.open("rb") as stream:
            if stream.read(5) != b"%PDF-":
                raise ValueError("PDF inválido")
    elif ext == ".html" and "<html" not in path.read_text().lower():
        raise ValueError("Documento HTML inválido")


def audit(manifest):
    root = manifest.parent
    config = json.loads(manifest.read_text())
    profile = json.loads(PROFILE.read_text())
    if config["profile"] != profile["profile"]:
        raise ValueError("Perfil desconhecido")
    rules = profile["deliverables"]
    files = config["files"]
    exclusions = set(config.get("exclude", []))
    problems = []
    actual = set()
    series = {}
    unexpected = set(files) - {r["slot"] for r in rules}
    if unexpected:
        problems.append("Chaves desconhecidas: " + ", ".join(sorted(unexpected)))
    for rule in rules:
        slot = rule["slot"]
        try:
            path = relative_file(root, files[slot])
            name = path.relative_to(root).as_posix()
            if name in exclusions or any(part.startswith(".") for part in Path(name).parts):
                raise ValueError("Arquivo excluído da distribuição")
            if name in actual:
                raise ValueError("Arquivo já usado por outro item")
            inspect_file(path, rule)
            if slot.startswith(("mascot/renders/", "mascot/stickers/")) and path.suffix in (".png", ".webp"):
                group = (slot.rsplit("/", 1)[0], path.suffix)
                with path.open("rb") as stream:
                    signature = digest(stream)
                seen = series.setdefault(group, {})
                if signature in seen:
                    raise ValueError(f"Conteúdo duplicado da série: {seen[signature]}")
                seen[signature] = name
            actual.add(name)
        except (OSError, KeyError, ValueError, ElementTree.ParseError) as exc:
            problems.append(f"{slot}: {exc}")
    if problems:
        raise ValueError("\n".join(problems))
    print(f"{len(rules)} itens em {len(Counter(r['slot'].split('/')[0] for r in rules))} famílias.")
    return exclusions


def package_files(root, exclusions):
    result = {}
    for path in sorted(root.rglob("*")):
        rel = path.relative_to(root)
        if any(part.startswith(".") for part in rel.parts) or rel.as_posix() in exclusions:
            continue
        if path.is_symlink():
            raise ValueError(f"Use arquivos locais no pacote: {rel}")
        if path.is_file():
            result[f"{root.name}/{rel.as_posix()}"] = path
    return result


def digest(stream):
    hash_value = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        hash_value.update(block)
    return hash_value.digest()


def verify_zip(path, sources):
    with ZipFile(path) as archive:
        names = [entry.filename for entry in archive.infolist() if not entry.is_dir()]
        if len(names) != len(set(names)) or set(names) != sources.keys():
            raise ValueError("Conteúdo do ZIP difere da pasta distribuível")
        for name, source in sources.items():
            with archive.open(name) as packed, source.open("rb") as original:
                if digest(packed) != digest(original):
                    raise ValueError(f"Arquivo desatualizado no ZIP: {name}")
    print(f"ZIP verificado: {len(sources)} arquivos.")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("manifest", type=Path)
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument("--init", action="store_true", help="Criar mapa para uma nova marca")
    mode.add_argument("--pack", type=Path)
    mode.add_argument("--zip", type=Path)
    args = cli.parse_args()
    if args.init:
        profile = json.loads(PROFILE.read_text())
        skeleton = {"profile": profile["profile"], "exclude": [], "files": {
            item["slot"]: "" for item in profile["deliverables"]
        }}
        with args.manifest.open("x", encoding="utf-8") as stream:
            json.dump(skeleton, stream, ensure_ascii=False, indent=2)
            stream.write("\n")
        print(f"Mapa criado: {args.manifest}")
        return
    manifest = args.manifest.resolve(strict=True)
    exclusions = audit(manifest)
    target = args.pack or args.zip
    if not target:
        return
    target = target.resolve()
    if target.is_relative_to(manifest.parent):
        raise ValueError("Guarde o ZIP fora da pasta de entrega")
    sources = package_files(manifest.parent, exclusions)
    if args.zip:
        verify_zip(target, sources)
        return
    with NamedTemporaryFile(dir=target.parent, suffix=".zip", delete=False) as scratch:
        tmp = Path(scratch.name)
    try:
        with ZipFile(tmp, "w", ZIP_DEFLATED, compresslevel=5) as archive:
            for name, source in sources.items():
                archive.write(source, name)
        verify_zip(tmp, sources)
        tmp.replace(target)
    finally:
        tmp.unlink(missing_ok=True)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as error:
        sys.exit(str(error))
