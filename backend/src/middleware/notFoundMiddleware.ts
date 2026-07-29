

export const notFoundHandler = async (c: any) => {
  const requestId = crypto.randomUUID();
  const timestamp = new Date().toISOString();

  // Get available routes for suggestions (assuming you have access to router info)
  const availableRoutes = getAvailableRoutes(); // You'll need to implement this

  // Try to find similar routes for suggestions
  const suggestedRoutes = availableRoutes
    .filter((route) => {
      const segments: any = c.req.path.split("/").filter(Boolean);
      return segments.some((seg: any) => route.includes(seg));
    })
    .slice(0, 3);

  return c.json(
    {
      success: false,
      error: {
        code: "ENDPOINT_NOT_FOUND",
        type: "RouteError",
        message: `The requested resource '${c.req.path}' was not found`,
        details: {
          method: c.req.method,
          fullUrl: c.req.url,
          protocol: c.req.header("X-Forwarded-Proto") || c.req.protocol,
          host: c.req.header("host"),
          userAgent: c.req.header("user-agent"),
        },
        context: {
          timestamp,
          requestId,
          serviceVersion: process.env.npm_package_version || "unknown",
          environment: process.env.NODE_ENV || "development",
        },
        // suggestions: {
        //   similarRoutes: suggestedRoutes.length ? suggestedRoutes : undefined,
        //   commonSolutions: [
        //     "Check for typos in the URL",
        //     "Verify the HTTP method (GET, POST, etc.)",
        //     "Review the API documentation for available endpoints",
        //     "Ensure you're using the correct API version",
        //   ],
        // //   documentation: "https://your-api-docs.com/errors/ENDPOINT_NOT_FOUND",
        // },
      },
    },
    404,
    {
      // Additional headers
      "X-Request-ID": requestId,
      "X-Error-Type": "RouteNotFound",
      "Cache-Control": "no-store",

      // ...(process.env.NODE_ENV === 'development' && {
      //     'X-Available-Routes': availableRoutes.join(', ')
      //   })
    }
  );
};


// Helper function (you would implement this based on your router)
export function getAvailableRoutes(): string[] {
  // This should return your actual API routes
  // Example implementation might look like:
  // return app.routes.map(route => route.path);
  return [
    "/api/v1/users",
    "/api/v1/auth/signin",
    "/api/v1/auth/signout",
    "/api/v1/auth/session"
    // ... other routes
  ];
}
