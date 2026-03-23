from datetime import date, timedelta


async def get_or_create_streak(db, user_id: str) -> dict:
    streak = await db.streaks.find_one({"user_id": user_id})
    if not streak:
        now = date.today()
        doc = {
            "user_id": user_id,
            "current_streak": 0,
            "longest_streak": 0,
            "last_checkin_date": None,
            "total_checkins": 0,
            "freezes_used": 0,
            "last_freeze_applied": None,
            "updated_at": now.isoformat(),
        }
        result = await db.streaks.insert_one(doc)
        doc["_id"] = result.inserted_id
        streak = doc
    return streak


async def update_streak_after_checkin(db, user_id: str, checkin_date: date) -> dict:
    streak = await get_or_create_streak(db, user_id)

    today_str = checkin_date.isoformat()
    last_date_str = streak.get("last_checkin_date")

    if last_date_str == today_str:
        return streak

    new_current = 1
    if last_date_str:
        last_date = date.fromisoformat(last_date_str)
        diff = (checkin_date - last_date).days
        if diff == 1:
            new_current = streak["current_streak"] + 1
        elif diff == 0:
            new_current = streak["current_streak"]
        else:
            new_current = 1

    new_longest = max(streak["longest_streak"], new_current)
    new_total = streak["total_checkins"] + 1

    await db.streaks.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "current_streak": new_current,
                "longest_streak": new_longest,
                "last_checkin_date": today_str,
                "total_checkins": new_total,
                "updated_at": today_str,
            }
        },
        upsert=True,
    )

    streak["current_streak"] = new_current
    streak["longest_streak"] = new_longest
    streak["last_checkin_date"] = today_str
    streak["total_checkins"] = new_total
    return streak


async def check_and_reset_broken_streaks(db):
    """
    Called by scheduler at midnight (IST).
    For each user with an active streak that missed yesterday:
      1. If yesterday was a rest day → preserve streak (slide window forward).
      2. Else if a freeze is available → auto-apply it (slide window forward).
      3. Otherwise → reset streak to 0.
    """
    today = date.today()
    yesterday = today - timedelta(days=1)
    yesterday_str = yesterday.isoformat()
    today_str = today.isoformat()

    # Streaks that were NOT updated yesterday or today are at risk
    cursor = db.streaks.find({
        "current_streak": {"$gt": 0},
        "last_checkin_date": {"$lt": yesterday_str},
    })

    async for streak in cursor:
        user_id = streak["user_id"]

        # ── 1. Rest day check ────────────────────────────────────────────────
        rest_day = await db.rest_days.find_one({
            "user_id": user_id,
            "date": yesterday_str,
        })
        if rest_day:
            # Slide the window — rest day counts as "present"
            await db.streaks.update_one(
                {"_id": streak["_id"]},
                {"$set": {"last_checkin_date": yesterday_str, "updated_at": today_str}},
            )
            continue

        # ── 2. Streak freeze check ───────────────────────────────────────────
        total_checkins = streak.get("total_checkins", 0)
        freezes_earned = total_checkins // 10
        freezes_used = streak.get("freezes_used", 0)

        if freezes_earned > freezes_used:
            # Auto-apply one freeze
            await db.streaks.update_one(
                {"_id": streak["_id"]},
                {
                    "$set": {
                        "last_checkin_date": yesterday_str,
                        "freezes_used": freezes_used + 1,
                        "last_freeze_applied": yesterday_str,
                        "updated_at": today_str,
                    }
                },
            )
            continue

        # ── 3. Break streak ──────────────────────────────────────────────────
        await db.streaks.update_one(
            {"_id": streak["_id"]},
            {"$set": {"current_streak": 0, "updated_at": today_str}},
        )
