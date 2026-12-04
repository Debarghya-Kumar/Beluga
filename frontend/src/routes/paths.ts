export const ROUTES = {
	public: {
		home: "/",
		login: "/login",
		register: "/register",
	},
	student: {
		courses: "/student/courses",
		helperAi: "/student/helper-ai",
		dashboard: "/student/dashboard",
		profile: "/student/profile",
		allRoles: "/student/roles",
		feedback: "/student/feedback",
	},
	provider: {
		dashboard: "/provider/dashboard",
		courses: "/provider/courses",
		trainers: "/provider/trainers",
		allRoles: "/provider/roles",
		profile: "/provider/profile",
		feedback: "/provider/feedback",
	},
	admin: {
		dashboard: "/admin/dashboard",
		pendingReview: "/admin/pending-review",
		kicked: "/admin/kicked",
		students: "/admin/students",
		courseProviders: "/admin/course-providers",
		feedback: "/admin/feedback",
	},
} as const;
