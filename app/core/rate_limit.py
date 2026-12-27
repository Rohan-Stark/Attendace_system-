import time
from fastapi import Request, HTTPException, status

# Registry of all RateLimiter instances for test cleanup
_all_limiters: list = []


class RateLimiter:
    """
    A simple in-memory rate limiter for single-instance deployments.
    Tracks the number of requests per IP address for a specific endpoint within a time window.

    Limitation: Not synchronized across multiple application workers or
    horizontally scaled instances. Suitable for single-instance deployment/demo only.
    """
    def __init__(self, max_requests: int = 5, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests: dict[str, list[float]] = {}
        _all_limiters.append(self)

    def _prune_stale_keys(self, now: float):
        stale = [
            key for key, timestamps in self.requests.items()
            if not timestamps or (now - timestamps[-1]) >= self.window_seconds
        ]
        for key in stale:
            del self.requests[key]

    def __call__(self, request: Request):
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()

        if len(self.requests) > 1000:
            self._prune_stale_keys(now)

        timestamps = [t for t in self.requests.get(client_ip, []) if now - t < self.window_seconds]
        if len(timestamps) >= self.max_requests:
            self.requests[client_ip] = timestamps
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please try again later.",
            )

        timestamps.append(now)
        self.requests[client_ip] = timestamps

    def reset(self):
        """Clear all tracked requests. Used for testing."""
        self.requests.clear()


def reset_all_limiters():
    """Reset all registered rate limiter instances. Called between tests."""
    for limiter in _all_limiters:
        limiter.reset()
