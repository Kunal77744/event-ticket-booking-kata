from datetime import datetime, timezone


def to_utc(dt: datetime) -> datetime:
    """Normalize a naive or timezone-aware datetime to timezone-aware UTC."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def to_naive_utc(dt: datetime) -> datetime:
    """Convert a naive or timezone-aware datetime to naive UTC for DB storage."""
    return to_utc(dt).replace(tzinfo=None)


def now_utc() -> datetime:
    """Return the current timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)


def now_naive_utc() -> datetime:
    """Return the current naive UTC datetime for DB comparisons."""
    return now_utc().replace(tzinfo=None)
