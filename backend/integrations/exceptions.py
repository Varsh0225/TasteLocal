class IntegrationError(Exception):
    default_message = "External service request failed. Please try again."
    status_code = 503

    def __init__(self, message=None):
        super().__init__(message or self.default_message)
        self.message = message or self.default_message


class IntegrationUnavailable(IntegrationError):
    default_message = "External service is temporarily unavailable."


class IntegrationRateLimited(IntegrationError):
    default_message = "Too many requests. Please try again shortly."
    status_code = 429


class IntegrationTimeout(IntegrationError):
    default_message = "External service timed out. Please try again."


class AIUnavailable(IntegrationUnavailable):
    default_message = "AI recommendations are temporarily unavailable."


class MapsUnavailable(IntegrationUnavailable):
    default_message = "Map data is temporarily unavailable."


class HubSpotUnavailable(IntegrationUnavailable):
    default_message = "CRM synchronization is temporarily unavailable."
