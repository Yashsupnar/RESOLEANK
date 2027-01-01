
import "./sidebar-brand.css";

export function SidebarBrand() {
    return (
        <div className="resoleank-sidebar-brand">

            <div className="resoleank-sidebar-brand__symbol">
                <img
                    src="/brand/resoleank-symbol.png"
                    alt="RESOLEANK pipeline monitoring symbol"
                />
            </div>

            <div className="resoleank-sidebar-brand__content">

                <div className="resoleank-sidebar-brand__wordmark">
                    <span className="brand-reso">RESO</span>
                    <span className="brand-leank">LEANK</span>
                </div>

                <div className="resoleank-sidebar-brand__tagline">
                    INTELLIGENT UNDERGROUND
                    <br />
                    PIPELINE MONITORING
                </div>

            </div>
        </div>
    );
}
