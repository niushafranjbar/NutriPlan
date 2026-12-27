from django.contrib import admin
from .models import UserProfile, MealEntry, WeightEntry
from .models import AnalyticsEvent

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "name",
        "age",
        "height",
        "weight",
        "gender",
        "goal",
    )

    search_fields = ("user__username", "name")
    list_filter = ("gender", "goal", "activity")


@admin.register(MealEntry)
class MealEntryAdmin(admin.ModelAdmin):
    list_display = (
        "food_name",
        "user",
        "meal_type",
        "calories",
        "protein",
        "carbs",
        "fat",
        "date",
    )

    search_fields = ("food_name", "user__username")
    list_filter = ("meal_type", "date")
    date_hierarchy = "date"
    ordering = ("-date",)


@admin.register(WeightEntry)
class WeightEntryAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "weight",
        "date",
        "created_at",
    )

    search_fields = ("user__username",)
    list_filter = ("date",)
    date_hierarchy = "date"
    ordering = ("-date",)
@admin.register(AnalyticsEvent)
class AnalyticsEventAdmin(admin.ModelAdmin):
    list_display = (
        "event_type",
        "page",
        "user",
        "visitor_id",
        "created_at",
    )
    search_fields = (
        "page",
        "visitor_id",
        "user__username",
    )
    list_filter = (
        "event_type",
        "created_at",
    )
    ordering = ("-created_at",)
  