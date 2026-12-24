export const PAGES = {
  HOME: "/",

  MEDIA_PAGE: (slug: string) => `/m/${slug}`,
  MOVIES: "/movies",
  SERIES: "/series",
  ANIME: "/anime",
  CARTOONS: "/cartoons",
  CATALOG: "/catalog",

  LOGIN: "/login",
  REGISTER: "/register",

  USER_PROFILE: (username: string) => `/users/${username}/profile`,
  USER_FAVORITES: (username: string) => `/users/${username}/profile/favorites`,

  SETTINGS: "/settings",

  MY_PROFILE: "/profile",
  HISTORY: "/profile/history",
  FAVORITES: "/profile/favorites",
  WATCH_LATER: "/profile/watch-later",

  ADMIN: {
    CATEGORIES: "/admin/categories",
    CATEGORIES_EDIT: (id: number) => `/admin/categories/${id}`,
    GENRES: "/admin/genres",
    GENRES_NEW: "/admin/genres/new",
    GENRES_EDIT: (id: number) => `/admin/genres/${id}`,
    MEDIA: "/admin/media",
    MEDIA_NEW: "/admin/media/new",
    MEDIA_EDIT: (id: string) => `/admin/media/${id}`,
    TRANSLATIONS: "/admin/translations",
    TRANSLATIONS_NEW: "/admin/translations/new",
    TRANSLATIONS_EDIT: (id: number) => `/admin/translations/${id}`,

    CONTENT_MANAGER: (id: string) => `/admin/media/${id}/content`,

    USERS: "/admin/users",
    USERS_NEW: "/admin/users/new",
    USERS_EDIT: (id: string) => `/admin/users/${id}`,
  },
};
