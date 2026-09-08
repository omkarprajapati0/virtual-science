import AccountLayout from "../../layouts/AccountLayout.jsx";
import AccountForm from "../components/AccountForm.jsx";
export default function RegisterPage() {
  return (
    <AccountLayout
      title="Make room for discovery."
      description="Your learning journey will begin here."
    >
      <AccountForm mode="register" />
    </AccountLayout>
  );
}
