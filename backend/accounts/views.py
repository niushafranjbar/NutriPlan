from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, get_user_model
from django.shortcuts import get_object_or_404

from .models import UserProfile, MealEntry
from .serializers import (
    UserProfileSerializer,
    UserRegistrationSerializer,
    MealEntrySerializer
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
        email = request.data.get('username')
        password = request.data.get('password')

        User = get_user_model()

        try:
            user_obj = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {'error': 'Invalid email or password'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=user_obj.username,
            password=password
        )

        if user is None:
            return Response(
                {'error': 'Invalid email or password'},
                status=status.HTTP_400_BAD_REQUEST
            )

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'token': token.key,
            'username': user.username,
            'email': user.email,
            'name': user.first_name
        })


class MealEntryView(APIView):

    permission_classes = [IsAuthenticated]

    # دریافت غذاهای کاربر
    def get(self, request):
        entries = MealEntry.objects.filter(
            user=request.user
        ).order_by('-date', '-created_at')

        serializer = MealEntrySerializer(entries, many=True)
        return Response(serializer.data)

    # ذخیره غذای جدید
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
# حذف غذا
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