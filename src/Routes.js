import React from 'react';
import { Route, Routes as RouterRoutes } from 'react-router-dom';

import {Practice2} from './pages/Practice2';

const Routes = () => {
    return (
        <RouterRoutes>
            <Route path="/" element={<Practice2/>}/>
        </RouterRoutes>
    );
};

export default Routes;