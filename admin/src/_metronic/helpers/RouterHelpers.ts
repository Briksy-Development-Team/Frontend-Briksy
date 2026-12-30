export function getCurrentUrl(pathname: string) {
  return pathname.split(/[?#]/)[0]
}

export function checkIsActive(pathname: string, url: string, exact: boolean = false, excludePaths: string[] = []) {
  const current = getCurrentUrl(pathname)
  if (!current || !url) {
    return false
  }

  if (current === url) {
    return true
  }

  if (exact) {
    return false
  }

  if (current.startsWith(url + '/')) {
    if (excludePaths.some((excludePath) => current.startsWith(excludePath))) {
      return false
    }
    return true
  }

  return false
}

/**
 * Detail routes do not always retain the list's URL (for example,
 * `/companies/organization/builders` becomes `/companies/organization/:id`).
 * Keep the originating list path available for menu highlighting while the
 * user is navigating within the detail workspace.
 */
export function getMenuMatchPaths(pathname: string, state?: unknown): string[] {
  const fromPath = (state as { fromPath?: unknown } | null)?.fromPath
  return [pathname, typeof fromPath === 'string' ? fromPath : ''].filter(Boolean)
}
