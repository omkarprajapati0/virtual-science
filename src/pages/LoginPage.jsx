import AccountLayout from "../../layouts/AccountLayout.jsx";
import AccountForm from "../components/AccountForm.jsx";
export default function LoginPage() {
  return (
    <AccountLayout
      title="Welcome back."
      description="A little more curiosity. A little more discovery."
    >
      <AccountForm mode="login" />
    </AccountLayout>
  );
}
