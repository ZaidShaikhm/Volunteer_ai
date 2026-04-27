from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import Volunteer, Organization

@api_view(['POST'])
@permission_classes([AllowAny])
def signup_view(request):
    import traceback
    try:
        data = request.data
        username = data.get('username')
        password = data.get('password')
        email = data.get('email')
        role = data.get('role') # 'volunteer' or 'ngo'

        if not username or not password or not role:
            return Response({'error': 'Username, password and role are required'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(username=username, password=password, email=email)
        token, _ = Token.objects.get_or_create(user=user)

        profile_id = None
        try:
            if role == 'volunteer':
                profile = Volunteer.objects.create(
                    user=user,
                    name=data.get('name', username),
                    email=email or '',
                    lat=0.0,
                    lng=0.0,
                    status='available'
                )
                profile_id = profile.id
            elif role == 'ngo':
                profile = Organization.objects.create(
                    user=user,
                    name=data.get('name', username),
                )
                profile_id = profile.id
        except Exception as profile_err:
            user.delete()
            return Response({'error': f'Profile creation failed: {str(profile_err)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            'token': token.key,
            'user': {
                'username': user.username,
                'role': role,
                'profileId': profile_id
            }
        })
    except Exception as e:
        error_msg = traceback.format_exc()
        print(error_msg) # This will show in your terminal
        return Response({'error': f'Server Error: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    data = request.data
    username = data.get('username')
    password = data.get('password')

    user = authenticate(username=username, password=password)
    print(f"Login attempt for {username}: {'Success' if user else 'Failed'}")
    if not user:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

    token, _ = Token.objects.get_or_create(user=user)
    
    role = 'admin'
    profile_id = None
    if hasattr(user, 'volunteer_profile'):
        role = 'volunteer'
        profile_id = user.volunteer_profile.id
    elif hasattr(user, 'organization_profile'):
        role = 'ngo'
        profile_id = user.organization_profile.id

    return Response({
        'token': token.key,
        'user': {
            'username': user.username,
            'role': role,
            'profileId': profile_id
        }
    })
