"""Serving the built frontend from the API process.

Only wired up when `FRONTEND_DIST` is set (the Docker image does; local dev
uses the Vite server instead), so the backend stays API-only by default.
"""
from starlette.exceptions import HTTPException
from starlette.responses import Response
from starlette.staticfiles import StaticFiles
from starlette.types import Scope


class SinglePageApp(StaticFiles):
    """Static files, with the React app's index for its client-side routes.

    `/host` and `/w/{token}` exist only in the browser's router, so a refresh
    or a shared guest link must still get index.html. Two things must *not*
    fall back to it, or a typo would come back as a 200 HTML page: unknown
    `/api/*` paths, and anything that looks like a file (a missing bundle).
    """

    async def get_response(self, path: str, scope: Scope) -> Response:
        try:
            return await super().get_response(path, scope)
        except HTTPException as error:
            if error.status_code != 404 or not self._is_client_route(path):
                raise
            return await super().get_response("index.html", scope)

    @staticmethod
    def _is_client_route(path: str) -> bool:
        if path == "api" or path.startswith("api/"):
            return False
        return "." not in path.rsplit("/", 1)[-1]
