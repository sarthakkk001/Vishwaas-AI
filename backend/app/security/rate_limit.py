import functools
import threading
import time
from collections import defaultdict, deque
from flask import current_app, request
from app.utils.responses import error_response

_lock = threading.Lock()
_buckets: dict[str, deque[float]] = defaultdict(deque)


def rate_limit(limit: int = 30, window_seconds: int = 60, key_prefix: str = "default"):
    """Lightweight sliding-window rate limiter per client IP and endpoint prefix."""

    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            if current_app.config.get("TESTING"):
                return fn(*args, **kwargs)

            client_ip = request.headers.get("X-Forwarded-For", request.remote_addr or "unknown").split(",")[0].strip()
            bucket_key = f"{key_prefix}:{client_ip}"
            now = time.monotonic()

            with _lock:
                q = _buckets[bucket_key]
                cutoff = now - window_seconds
                while q and q[0] < cutoff:
                    q.popleft()
                if len(q) >= limit:
                    return error_response(
                        "Too many requests right now. Please pause for a moment and try again.",
                        429,
                        code="RATE_LIMITED",
                    )
                q.append(now)

            return fn(*args, **kwargs)

        return wrapper

    return decorator
