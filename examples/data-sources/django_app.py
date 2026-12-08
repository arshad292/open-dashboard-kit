from django.conf import settings

settings.configure(
    SECRET_KEY="local-fictional-data-fixture",
    ROOT_URLCONF=__name__,
    ALLOWED_HOSTS=["localhost", "127.0.0.1", "testserver"],
    INSTALLED_APPS=["rest_framework"],
    REST_FRAMEWORK={"DEFAULT_AUTHENTICATION_CLASSES": [], "UNAUTHENTICATED_USER": None},
    DEFAULT_CHARSET="utf-8",
)
import django
django.setup()

from django.core.wsgi import get_wsgi_application
from django.urls import path
from rest_framework.response import Response
from rest_framework.views import APIView

class Tickets(APIView):
    def get(self, _request):
        rows = [{"team": "Operations", "open": 18}, {"team": "Billing", "open": 7}]
        return Response({"count": len(rows), "next": None, "previous": None, "results": rows})

urlpatterns = [path("tickets/", Tickets.as_view())]
_wsgi = get_wsgi_application()

def application(environ, start_response):
    def with_cors(status, headers, exc_info=None):
        origin = environ.get("HTTP_ORIGIN")
        if origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
            headers.extend([("Access-Control-Allow-Origin", origin), ("Vary", "Origin")])
        return start_response(status, headers, exc_info)
    return _wsgi(environ, with_cors)

if __name__ == "__main__":
    from wsgiref.simple_server import make_server
    with make_server("127.0.0.1", 4181, application) as server:
        server.serve_forever()
