from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.db import Database, get_db
from app.main import create_app

INDEX = "<!doctype html><title>spa</title>"


@pytest.fixture
def site(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, db: Database) -> Iterator[TestClient]:
    """The real app, told where a built frontend lives."""
    root = tmp_path / "dist"
    (root / "assets").mkdir(parents=True)
    (root / "index.html").write_text(INDEX)
    (root / "assets" / "app.js").write_text("console.log('hi')")
    (tmp_path / "secret.txt").write_text("outside the dist")

    monkeypatch.setenv("FRONTEND_DIST", str(root))
    get_settings.cache_clear()
    app = create_app()

    def override_get_db() -> Iterator[Database]:
        yield db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        yield client
    get_settings.cache_clear()


def test_root_serves_the_index(site: TestClient) -> None:
    response = site.get("/")
    assert response.status_code == 200
    assert response.text == INDEX


@pytest.mark.parametrize("path", ["/host", "/w/some-token", "/anything/else"])
def test_client_side_routes_fall_back_to_the_index(site: TestClient, path: str) -> None:
    response = site.get(path)
    assert response.status_code == 200
    assert response.text == INDEX


def test_built_assets_are_served_as_themselves(site: TestClient) -> None:
    response = site.get("/assets/app.js")
    assert response.status_code == 200
    assert response.text == "console.log('hi')"


def test_a_missing_asset_is_a_404_not_the_index(site: TestClient) -> None:
    assert site.get("/assets/missing.js").status_code == 404


def test_api_routes_still_win(site: TestClient) -> None:
    # An unknown guest token is the generic 404, not the SPA shell.
    response = site.get("/api/waitlist/not-a-real-token")
    assert response.status_code == 404
    assert response.text != INDEX


def test_unknown_api_paths_are_json_404s_not_the_index(site: TestClient) -> None:
    response = site.get("/api/nope")
    assert response.status_code == 404
    assert response.json() == {"detail": "Not Found"}


def test_paths_cannot_escape_the_dist_directory(site: TestClient) -> None:
    response = site.get("/..%2fsecret.txt")
    assert "outside the dist" not in response.text


def test_without_a_dist_the_backend_is_api_only(client: TestClient) -> None:
    # The default: no FRONTEND_DIST, so nothing but the API is mounted.
    assert client.get("/").status_code == 404
