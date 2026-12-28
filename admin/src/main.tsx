import { createRoot } from 'react-dom/client'
// Axios
import axios from 'axios'
import { Provider } from "react-redux";
import { store } from "./app/services/store/index";
import { QueryClient, QueryClientProvider } from 'react-query'
// Apps
import { MetronicI18nProvider } from './_metronic/i18n/Metronici18n'
import './_metronic/assets/sass/style.react.scss'
import './_metronic/assets/keenicons/duotone/style.css'
/**
 * TIP: Replace this style import with rtl styles to enable rtl mode
 *
 * import './_metronic/assets/css/style.rtl.css'
 **/
import './_metronic/assets/sass/style.scss'
// Keep shared admin controls in the primary stylesheet as well as their
// route-level imports. This prevents missing CSS when a deployment uploads
// the latest JavaScript chunks without every lazy CSS asset.
import './app/modules/apps/component/ModalShell.css'
import './app/modules/apps/shared_table/entity-list/EntityList.css'
import { AppRoutes } from './app/routing/AppRoutes'
import { AuthInit, AuthProvider, setupAxios } from './app/modules/auth'
import { FormValidation } from './app/components/forms/FormValidation'

/**
 * Inject Metronic interceptors for axios.
 *
 * @see https://github.com/axios/axios#interceptors
 */
setupAxios(axios)

const queryClient = new QueryClient()
const container = document.getElementById('root')
if (container) {
  createRoot(container).render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <AuthInit>
          <MetronicI18nProvider>
            <AuthProvider>
              <FormValidation />
              <AppRoutes />
            </AuthProvider>
          </MetronicI18nProvider>
        </AuthInit>
      </Provider>
    </QueryClientProvider>
  )
}
