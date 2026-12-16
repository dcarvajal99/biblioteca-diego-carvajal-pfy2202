// Componente raíz: arma los proveedores que usa toda la aplicación.
//   - Provider (React Redux): entrega el store a useSelector, useDispatch y los hooks de RTK Query.
//   - ApolloProvider: entrega el cliente de la API GraphQL a useQuery.
//   - RouterProvider: el enrutador con el árbol de rutas. main.jsx crea uno del navegador
//     (createBrowserRouter) y las pruebas uno en memoria (createMemoryRouter).
import { ApolloProvider } from '@apollo/client/react';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router/dom';

function App({ store, enrutador, clienteGraphQL }) {
    return (
        <Provider store={store}>
            <ApolloProvider client={clienteGraphQL}>
                <RouterProvider router={enrutador} />
            </ApolloProvider>
        </Provider>
    );
}

export default App;
