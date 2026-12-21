import { redirect } from "next/navigation";

// O app tem um restaurante só: a página inicial leva direto para ele.
const HomePage = () => redirect("/anderson-donalds");

export default HomePage;
