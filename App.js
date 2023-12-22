import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { AppProvider } from "./context/AppContext";
import Dashboard from "./components/Dashboard";
import DumperHome from "./components/DumperHome";
import ShovelHome from "./components/ShovelHome";
import LoadingScreen from "./components/LoadingScreen";
import LoadHistoryScreen from "./components/LoadHistoryScreen";
import Centralhub from "./components/Centralhub";
const Stack = createStackNavigator();

const App = () => {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Dashboard">
          <Stack.Screen name="Dashboard" component={Dashboard} />
          <Stack.Screen name="DumperHome" component={DumperHome} />
          <Stack.Screen name="ShovelHome" component={ShovelHome} />
          <Stack.Screen name="LoadingScreen" component={LoadingScreen} />
          <Stack.Screen
            name="LoadHistoryScreen"
            component={LoadHistoryScreen}
          />
          <Stack.Screen name="CentralHub" component={Centralhub} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
};

export default App;
