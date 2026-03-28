import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "whatsapp";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  icon?: string;
  iconFilled?: boolean;
  className?: string;
  fullWidth?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  external?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-primary hover:bg-primary-dark text-white shadow-md hover:shadow-lg hover:shadow-primary/20 transform hover:-translate-y-0.5",
  secondary:
    "bg-secondary hover:bg-teal-500 text-white shadow-lg hover:shadow-glow",
  outline:
    "bg-white border-2 border-gray-200 hover:border-primary/50 text-gray-700 hover:text-primary",
  ghost:
    "bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white",
  whatsapp:
    "bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-lg hover:shadow-green-500/30 transform hover:scale-105",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm rounded-lg",
  md: "px-6 py-3 text-sm rounded-lg",
  lg: "px-8 py-4 text-base rounded-xl",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  icon,
  iconFilled = false,
  className = "",
  fullWidth = false,
  onClick,
  type = "button",
  disabled = false,
  external = false,
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 font-bold transition-all duration-200 cursor-pointer select-none";
  const widthStyle = fullWidth ? "w-full" : "";
  const disabledStyle = disabled ? "opacity-50 pointer-events-none" : "";

  const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${disabledStyle} ${className}`.trim();

  const content = (
    <>
      {icon && (
        <span
          className={`material-symbols-outlined text-lg ${iconFilled ? "icon-filled" : ""}`}
        >
          {icon}
        </span>
      )}
      <span>{children}</span>
    </>
  );

  // External link or WhatsApp
  if (href && external) {
    return (
      <a
        href={href}
        className={combinedClassName}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    );
  }

  // Internal link
  if (href) {
    return (
      <Link href={href} className={combinedClassName}>
        {content}
      </Link>
    );
  }

  // Button element
  return (
    <button
      type={type}
      className={combinedClassName}
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
