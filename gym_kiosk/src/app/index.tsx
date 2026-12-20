import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

export default function Index() {
  //const { authenticated, loading } = useAuth();

  /*
  if (authenticated) {
    return <Redirect href="/(app)/(tabs)/home" />;
  }
*/
  
  return <Redirect href="/(app)/kiosk"/>;
}