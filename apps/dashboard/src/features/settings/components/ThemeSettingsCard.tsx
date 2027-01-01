import { Moon, Sun, Check } from "lucide-react";
import { useTheme } from "../../../app/ThemeProvider";
import "./theme-settings.css";

export default function ThemeSettingsCard() {
    const { theme, setTheme } = useTheme();

    return (
        <section className="theme-settings-card">
            <div className="theme-settings-heading">
                <div>
                    <h2>Appearance</h2>
                    <p>
                        Customize your RESOLEANK dashboard appearance.
                    </p>
                </div>
            </div>

            <div className="theme-options">

                <button
                    className={`theme-option ${theme === "light" ? "selected" : ""
                        }`}
                    onClick={() => setTheme("light")}
                    aria-pressed={theme === "light"}
                >
                    <Sun size={22} />

                    <span>
                        <strong>Light Mode</strong>
                        <small>Cream white and cobalt blue</small>
                    </span>

                    {theme === "light" && <Check size={18} />}
                </button>


                <button
                    className={`theme-option ${theme === "dark" ? "selected" : ""
                        }`}
                    onClick={() => setTheme("dark")}
                    aria-pressed={theme === "dark"}
                >
                    <Moon size={22} />

                    <span>
                        <strong>Dark Mode</strong>
                        <small>Charcoal and soft cobalt blue</small>
                    </span>

                    {theme === "dark" && <Check size={18} />}
                </button>

            </div>
        </section>
    );
}