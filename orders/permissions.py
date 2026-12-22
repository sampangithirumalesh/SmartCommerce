from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):

    message = "Only administrators can access this resource."

    def has_permission(self, request, view):

        return (
            request.user
            and request.user.is_authenticated
            and (
                request.user.is_superuser
                or request.user.groups.filter(name='Admin').exists()
            )
        )

        