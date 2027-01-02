export function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="message border-tomato bg-tomato-pale text-tomato">
      {children}
    </p>
  );
}
