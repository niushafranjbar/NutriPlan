import json
import urllib.parse
import urllib.request
import urllib.error
from datetime import timedelta
from django.utils import timezone
from django.db.models.functions import TruncDate
from django.db.models import Count
from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.authtoken.models import Token

from .models import UserProfile, MealEntry, WeightEntry, AnalyticsEvent
from .serializers import (
    UserProfileSerializer,
    UserRegistrationSerializer,
    MealEntrySerializer,
    WeightEntrySerializer
)


class UserProfileView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, created = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={'name': request.user.first_name}
        )

        if not profile.name and request.user.first_name:
            profile.name = request.user.first_name
            profile.save()

        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    def put(self, request):
        profile, created = UserProfile.objects.get_or_create(
            user=request.user,
            defaults={'name': request.user.first_name}
        )

        serializer = UserProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class UserRegistrationView(APIView):

    permission_classes = []

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()
            token, created = Token.objects.get_or_create(user=user)

            return Response(
                {
                    'token': token.key,
                    'username': user.username,
                    'email': user.email
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class UserLoginView(APIView):

    permission_classes = []

    def post(self, request):
        email = (request.data.get('username') or '').strip()
        password = request.data.get('password')

        User = get_user_model()

        users = User.objects.filter(email__iexact=email)

        authenticated_users = []

        for user_obj in users:
            user = authenticate(
                request,
                username=user_obj.username,
                password=password
            )

            if user is not None:
                authenticated_users.append(user)

        if len(authenticated_users) == 0:
            return Response(
                {'error': 'Invalid email or password'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(authenticated_users) > 1:
            return Response(
                {'error': 'Multiple accounts match these credentials. Please contact support.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticated_users[0]

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'token': token.key,
            'username': user.username,
            'email': user.email,
            'name': user.first_name
        })

class MealEntryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        entries = MealEntry.objects.filter(
            user=request.user
        ).order_by('-date', '-created_at')

        serializer = MealEntrySerializer(entries, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = MealEntrySerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class MealEntryDetailView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        entry = get_object_or_404(
            MealEntry,
            pk=pk,
            user=request.user
        )

        entry.delete()

        return Response(
            {'message': 'Meal entry deleted successfully'},
            status=status.HTTP_200_OK
        )


class WeightEntryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        entries = WeightEntry.objects.filter(
            user=request.user
        ).order_by('date', 'created_at')

        serializer = WeightEntrySerializer(
            entries,
            many=True
        )

        return Response(serializer.data)

    def post(self, request):
        serializer = WeightEntrySerializer(data=request.data)

        if serializer.is_valid():
            entry = serializer.save(user=request.user)

            profile, created = UserProfile.objects.get_or_create(
                user=request.user
            )

            profile.weight = entry.weight
            profile.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class WeightEntryDetailView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        entry = get_object_or_404(
            WeightEntry,
            pk=pk,
            user=request.user
        )

        entry.delete()

        latest_entry = WeightEntry.objects.filter(
            user=request.user
        ).order_by('-date', '-created_at').first()

        if latest_entry:
            profile, created = UserProfile.objects.get_or_create(
                user=request.user
            )

            profile.weight = latest_entry.weight
            profile.save()

        return Response(
            {'message': 'Weight entry deleted successfully'},
            status=status.HTTP_200_OK
        )


class RestaurantSearchView(APIView):

    permission_classes = []

    def get(self, request):

        api_key = settings.FOURSQUARE_API_KEY

        # Temporary debugging information
        print("FOURSQUARE KEY LOADED:", bool(api_key))
        print("KEY LENGTH:", len(api_key) if api_key else 0)

        if not api_key:
            return Response(
                {"error": "Foursquare API key is not configured."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        latitude = request.query_params.get("latitude")
        longitude = request.query_params.get("longitude")
        cuisine = request.query_params.get("cuisine", "All")

        if not latitude or not longitude:
            return Response(
                {"error": "Latitude and longitude are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            latitude = float(latitude)
            longitude = float(longitude)

            if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                raise ValueError()

        except ValueError:
            return Response(
                {"error": "Invalid coordinates."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if cuisine == "All":
            query = "restaurant"
        elif cuisine == "Healthy":
            query = "healthy food restaurant"
        else:
            query = cuisine + " restaurant"

        params = {
            "ll": f"{latitude},{longitude}",
            "radius": 5000,
            "query": query,
            "limit": 30,
            "sort": "DISTANCE"
        }

        url = (
            "https://places-api.foursquare.com/places/search?"
            + urllib.parse.urlencode(params)
        )

        headers = {
            "Authorization": f"Bearer {api_key.strip()}",
            "X-Places-Api-Version": "2025-06-17",
            "Accept": "application/json"
        }

        api_request = urllib.request.Request(
            url,
            headers=headers,
            method="GET"
        )

        try:
            with urllib.request.urlopen(
                api_request,
                timeout=20
            ) as response:

                data = json.loads(response.read().decode("utf-8"))

            return Response(data)

        except urllib.error.HTTPError as error:

            error_body = error.read().decode(
                "utf-8",
                errors="replace"
            )

            print("FOURSQUARE HTTP ERROR:", error.code)
            print("FOURSQUARE ERROR BODY:", error_body)

            return Response(
                {
                    "error": "Foursquare API request failed.",
                    "details": error_body
                },
                status=status.HTTP_502_BAD_GATEWAY
            )

        except Exception as error:

            print("FOURSQUARE CONNECTION ERROR:", str(error))

            return Response(
                {
                    "error": "Could not connect to Foursquare.",
                    "details": str(error)
                },
                status=status.HTTP_502_BAD_GATEWAY
            )
class AnalyticsEventView(APIView):

    permission_classes = []

    def post(self, request):
        event_type = request.data.get("event_type", "page_view")
        page = request.data.get("page", "")
        visitor_id = request.data.get("visitor_id", "")

        allowed_events = ["page_view", "feature_use"]

        if event_type not in allowed_events:
            return Response(
                {"error": "Invalid event type."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not isinstance(page, str) or len(page) > 200:
            return Response(
                {"error": "Invalid page."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not isinstance(visitor_id, str) or len(visitor_id) > 100:
            return Response(
                {"error": "Invalid visitor ID."},
                status=status.HTTP_400_BAD_REQUEST
            )

        AnalyticsEvent.objects.create(
            user=request.user if request.user.is_authenticated else None,
            visitor_id=visitor_id,
            event_type=event_type,
            page=page
        )

        return Response(
            {"message": "Event recorded."},
            status=status.HTTP_201_CREATED
        )        
class AdminDashboardStatsView(APIView):

    permission_classes = [IsAdminUser]

    def get(self, request):

        User = get_user_model()

        total_users = User.objects.count()
        total_meals = MealEntry.objects.count()
        total_weights = WeightEntry.objects.count()

        total_page_views = AnalyticsEvent.objects.filter(
            event_type="page_view"
        ).count()

        total_feature_uses = AnalyticsEvent.objects.filter(
            event_type="feature_use"
        ).count()

        popular_pages = (
            AnalyticsEvent.objects
            .filter(event_type="page_view")
            .exclude(page="")
            .values("page")
            .annotate(views=Count("id"))
            .order_by("-views")[:5]
        )

        recent_activity = (
            AnalyticsEvent.objects
            .select_related("user")
            .order_by("-created_at")[:10]
        )

        recent_activity_data = []

        for event in recent_activity:
            recent_activity_data.append({
                "event_type": event.event_type,
                "page": event.page,
                "username": (
                    event.user.username if event.user else "Anonymous"
                ),
                "created_at": event.created_at.isoformat()
            })

        # Last 7 days traffic
        today = timezone.localdate()
        start_date = today - timedelta(days=6)

        daily_stats = (
            AnalyticsEvent.objects
            .filter(
                event_type="page_view",
                created_at__date__gte=start_date,
                created_at__date__lte=today
            )
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(views=Count("id"))
            .order_by("day")
        )

        daily_views_dict = {
            item["day"]: item["views"]
            for item in daily_stats
        }

        daily_page_views = []

        for i in range(7):
            day = start_date + timedelta(days=i)

            daily_page_views.append({
                "date": day.isoformat(),
                "views": daily_views_dict.get(day, 0)
            })

        return Response({
            "total_users": total_users,
            "total_meals": total_meals,
            "total_weights": total_weights,
            "total_page_views": total_page_views,
            "total_feature_uses": total_feature_uses,
            "popular_pages": list(popular_pages),
            "recent_activity": recent_activity_data,
            "daily_page_views": daily_page_views
        })