import Hero from "@/components/Hero";
import RegisterForm from "@/components/RegisterForm";

export default function Home() {
  return (
    <main>
      <Hero
        title="🎄 Youth Dinner"
        subtitle="Add your name to the guest list. We'll also draw your Secret Santa."
      />
      <section className="mx-auto max-w-sm px-6 py-10">
        <RegisterForm />
      </section>
    </main>
  );
}