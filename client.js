(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/react-shim.cjs
  var require_react_shim = __commonJS({
    "src/react-shim.cjs"(exports, module) {
      module.exports = globalThis.__BOOK_LOOM_REACT__;
    }
  });

  // node_modules/lucide-react/dist/esm/shared/src/utils.js
  var toKebabCase, mergeClasses;
  var init_utils = __esm({
    "node_modules/lucide-react/dist/esm/shared/src/utils.js"() {
      toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
      mergeClasses = (...classes) => classes.filter((className, index, array) => {
        return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
      }).join(" ").trim();
    }
  });

  // node_modules/lucide-react/dist/esm/defaultAttributes.js
  var defaultAttributes;
  var init_defaultAttributes = __esm({
    "node_modules/lucide-react/dist/esm/defaultAttributes.js"() {
      defaultAttributes = {
        xmlns: "http://www.w3.org/2000/svg",
        width: 24,
        height: 24,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      };
    }
  });

  // node_modules/lucide-react/dist/esm/Icon.js
  var import_react, Icon;
  var init_Icon = __esm({
    "node_modules/lucide-react/dist/esm/Icon.js"() {
      import_react = __toESM(require_react_shim());
      init_defaultAttributes();
      init_utils();
      Icon = (0, import_react.forwardRef)(
        ({
          color = "currentColor",
          size = 24,
          strokeWidth = 2,
          absoluteStrokeWidth,
          className = "",
          children,
          iconNode,
          ...rest
        }, ref) => {
          return (0, import_react.createElement)(
            "svg",
            {
              ref,
              ...defaultAttributes,
              width: size,
              height: size,
              stroke: color,
              strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
              className: mergeClasses("lucide", className),
              ...rest
            },
            [
              ...iconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)),
              ...Array.isArray(children) ? children : [children]
            ]
          );
        }
      );
    }
  });

  // node_modules/lucide-react/dist/esm/createLucideIcon.js
  var import_react2, createLucideIcon;
  var init_createLucideIcon = __esm({
    "node_modules/lucide-react/dist/esm/createLucideIcon.js"() {
      import_react2 = __toESM(require_react_shim());
      init_utils();
      init_Icon();
      createLucideIcon = (iconName, iconNode) => {
        const Component = (0, import_react2.forwardRef)(
          ({ className, ...props }, ref) => (0, import_react2.createElement)(Icon, {
            ref,
            iconNode,
            className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
            ...props
          })
        );
        Component.displayName = `${iconName}`;
        return Component;
      };
    }
  });

  // node_modules/lucide-react/dist/esm/icons/book-open-text.js
  var BookOpenText;
  var init_book_open_text = __esm({
    "node_modules/lucide-react/dist/esm/icons/book-open-text.js"() {
      init_createLucideIcon();
      BookOpenText = createLucideIcon("BookOpenText", [
        ["path", { d: "M12 7v14", key: "1akyts" }],
        ["path", { d: "M16 12h2", key: "7q9ll5" }],
        ["path", { d: "M16 8h2", key: "msurwy" }],
        [
          "path",
          {
            d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
            key: "ruj8y"
          }
        ],
        ["path", { d: "M6 12h2", key: "32wvfc" }],
        ["path", { d: "M6 8h2", key: "30oboj" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/book-open.js
  var BookOpen;
  var init_book_open = __esm({
    "node_modules/lucide-react/dist/esm/icons/book-open.js"() {
      init_createLucideIcon();
      BookOpen = createLucideIcon("BookOpen", [
        ["path", { d: "M12 7v14", key: "1akyts" }],
        [
          "path",
          {
            d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
            key: "ruj8y"
          }
        ]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/circle-alert.js
  var CircleAlert;
  var init_circle_alert = __esm({
    "node_modules/lucide-react/dist/esm/icons/circle-alert.js"() {
      init_createLucideIcon();
      CircleAlert = createLucideIcon("CircleAlert", [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
        ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/external-link.js
  var ExternalLink;
  var init_external_link = __esm({
    "node_modules/lucide-react/dist/esm/icons/external-link.js"() {
      init_createLucideIcon();
      ExternalLink = createLucideIcon("ExternalLink", [
        ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
        ["path", { d: "M10 14 21 3", key: "gplh6r" }],
        ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/file-down.js
  var FileDown;
  var init_file_down = __esm({
    "node_modules/lucide-react/dist/esm/icons/file-down.js"() {
      init_createLucideIcon();
      FileDown = createLucideIcon("FileDown", [
        ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
        ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
        ["path", { d: "M12 18v-6", key: "17g6i2" }],
        ["path", { d: "m9 15 3 3 3-3", key: "1npd3o" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/loader-circle.js
  var LoaderCircle;
  var init_loader_circle = __esm({
    "node_modules/lucide-react/dist/esm/icons/loader-circle.js"() {
      init_createLucideIcon();
      LoaderCircle = createLucideIcon("LoaderCircle", [
        ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/waypoints.js
  var Waypoints;
  var init_waypoints = __esm({
    "node_modules/lucide-react/dist/esm/icons/waypoints.js"() {
      init_createLucideIcon();
      Waypoints = createLucideIcon("Waypoints", [
        ["circle", { cx: "12", cy: "4.5", r: "2.5", key: "r5ysbb" }],
        ["path", { d: "m10.2 6.3-3.9 3.9", key: "1nzqf6" }],
        ["circle", { cx: "4.5", cy: "12", r: "2.5", key: "jydg6v" }],
        ["path", { d: "M7 12h10", key: "b7w52i" }],
        ["circle", { cx: "19.5", cy: "12", r: "2.5", key: "1piiel" }],
        ["path", { d: "m13.8 17.7 3.9-3.9", key: "1wyg1y" }],
        ["circle", { cx: "12", cy: "19.5", r: "2.5", key: "13o1pw" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/icons/x.js
  var X;
  var init_x = __esm({
    "node_modules/lucide-react/dist/esm/icons/x.js"() {
      init_createLucideIcon();
      X = createLucideIcon("X", [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]);
    }
  });

  // node_modules/lucide-react/dist/esm/lucide-react.js
  var init_lucide_react = __esm({
    "node_modules/lucide-react/dist/esm/lucide-react.js"() {
      init_circle_alert();
      init_loader_circle();
      init_book_open_text();
      init_book_open();
      init_external_link();
      init_file_down();
      init_waypoints();
      init_x();
    }
  });

  // src/styles.js
  var STYLES;
  var init_styles = __esm({
    "src/styles.js"() {
      STYLES = String.raw`
/* v0.7 设计令牌：宿主已注入同名 dsw 变量时跟随宿主，外部浏览器 / 离线导出回退到本蓝紫科技色板。 */
.bl-shell,.bl-library,.bl-entry,.bl-preview{--dsw-alias-bg-base:#07060F;--dsw-alias-bg-2:#0D0B1C;--dsw-alias-bg-elevated:#16122B;--dsw-alias-bg-hover:#1E1838;--dsw-alias-bg-selected:#26204A;--dsw-alias-bg-inset:#0A0817;--dsw-alias-bg-brand:#8F7BF6;--dsw-alias-bg-danger:#3A2326;--dsw-alias-border-secondary:#2E2757;--dsw-alias-border-primary:#463C78;--dsw-alias-border-focus:#8F7BF6;--dsw-alias-border-danger:#5A2E33;--dsw-alias-label-primary:#F0EDFB;--dsw-alias-label-secondary:#A9A1CC;--dsw-alias-label-tertiary:#6E6794;--dsw-alias-label-brand:#8F7BF6;--dsw-alias-label-link:#6E8FE6;--dsw-alias-label-success:#5FD3E6;--dsw-alias-label-warning:#B08CF0;--dsw-alias-label-error:#F26D6D;--dsw-alias-label-on-color:#17112B;--dsw-alias-on-brand:#17112B;--dsw-alias-line-structure:#3B3560;--dsw-alias-line-theme:#585186;--dsw-alias-shadow:rgba(3,2,12,.6)}
*{box-sizing:border-box;letter-spacing:0}.bl-shell,.bl-library,.bl-entry{width:100%;height:100%;min-width:0;min-height:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font:13px/1.45 ui-sans-serif,system-ui,sans-serif}.bl-shell button,.bl-library button,.bl-entry button,.bl-shell input,.bl-library input,.bl-entry input{font:inherit;color:inherit}.bl-shell button,.bl-library button,.bl-entry button{border:0}.bl-toolbar{height:52px;display:flex;align-items:center;gap:8px;padding:0 10px;border-bottom:1px solid var(--dsw-alias-border-secondary);background:var(--dsw-alias-bg-2);position:relative;z-index:5}.bl-book-button{display:flex;align-items:center;gap:7px;min-width:160px;max-width:260px;height:34px;padding:0 9px;background:transparent;border-radius:6px!important}.bl-book-button:hover{background:var(--dsw-alias-bg-hover)}.bl-book-button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.bl-view-tabs{display:flex;height:34px;padding:2px;background:var(--dsw-alias-bg-inset);border:1px solid var(--dsw-alias-border-secondary);border-radius:10px}.bl-view-tabs button{display:flex;align-items:center;gap:5px;height:28px;padding:0 11px;background:transparent;border-radius:8px}.bl-view-tabs button.active{background:var(--dsw-alias-bg-base);box-shadow:0 0 0 1px var(--dsw-alias-border-secondary)}.bl-search{height:34px;min-width:170px;max-width:340px;flex:1;display:flex;align-items:center;gap:7px;padding:0 10px;border:1px solid var(--dsw-alias-border-secondary);border-radius:10px;background:var(--dsw-alias-bg-inset)}.bl-search:focus-within{border-color:var(--dsw-alias-border-focus)}.bl-search input{width:100%;min-width:0;border:0;outline:0;background:transparent}.bl-progress-control{display:flex;align-items:center;gap:10px}.bl-progress-control>label:first-child{display:flex;align-items:center;gap:5px}.bl-progress-control input[type=range]{width:74px}.bl-toggle{display:flex;align-items:center;gap:6px;white-space:nowrap}.bl-toggle input{position:absolute;opacity:0}.bl-toggle span{width:28px;height:16px;border-radius:8px;background:var(--dsw-alias-bg-elevated);border:1px solid var(--dsw-alias-border-primary);position:relative}.bl-toggle span:after{content:'';position:absolute;width:10px;height:10px;left:2px;top:2px;border-radius:50%;background:var(--dsw-alias-label-tertiary);transition:transform .18s ease}.bl-toggle input:checked+span{background:var(--dsw-alias-label-success)}.bl-toggle input:checked+span:after{transform:translateX(12px);background:var(--dsw-alias-label-on-color)}.bl-workspace{height:calc(100% - 52px);display:grid;grid-template-columns:minmax(160px,220px) minmax(360px,1fr) minmax(220px,292px);min-width:0;min-height:0}.bl-tree,.bl-detail{min-width:0;min-height:0;overflow:auto;background:var(--dsw-alias-bg-base)}.bl-tree{border-right:1px solid var(--dsw-alias-border-secondary)}.bl-tree h2,.bl-detail>h2{margin:0;padding:14px 14px 9px;font-size:13px}.bl-tree-list{padding:0 6px 12px}.bl-tree-list button{width:100%;min-height:34px;display:grid;grid-template-columns:24px minmax(0,1fr);align-items:center;gap:4px;padding:5px 7px 5px calc(7px + var(--bl-depth,0)*12px);text-align:left;background:transparent;border-radius:5px}.bl-tree-list button:hover{background:var(--dsw-alias-bg-hover)}.bl-tree-list button.active{position:relative;background:var(--dsw-alias-bg-selected);color:var(--dsw-alias-label-primary)}.bl-tree-list button.active::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:2.5px;border-radius:2px;background:var(--dsw-alias-bg-brand)}.bl-tree-list button.locked{opacity:.36}.bl-tree-index{display:grid;place-items:center;width:20px;height:20px;border:1px solid var(--dsw-alias-border-secondary);border-radius:50%;font-size:10px}.bl-canvas{position:relative;min-width:0;min-height:0;overflow:hidden;background-color:var(--dsw-alias-bg-base);background-image:radial-gradient(ellipse 62% 52% at 50% 45%,rgba(143,123,246,.11),transparent 70%),linear-gradient(rgba(143,123,246,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(143,123,246,.05) 1px,transparent 1px);background-size:auto,32px 32px,32px 32px,auto}.bl-graph,.bl-radial{display:block;width:100%;height:100%;min-width:0;min-height:0}.bl-edge{stroke:var(--dsw-alias-line-structure);stroke-width:1;opacity:.45;cursor:pointer;transition:opacity .18s ease}.bl-edge.theme{stroke:var(--dsw-alias-line-theme);stroke-dasharray:5 4}.bl-edge.concept{stroke:var(--dsw-alias-label-link);stroke-width:1.5;stroke-dasharray:6 5;animation:bl-dashflow 1.6s linear infinite}.bl-edge.argument{stroke:var(--dsw-alias-label-warning);stroke-width:2.5}.bl-edge.active{opacity:.9}.bl-edge.selected{stroke:var(--dsw-alias-label-brand);stroke-width:3;opacity:1}@keyframes bl-dashflow{to{stroke-dashoffset:-11}}.bl-node{cursor:pointer;outline:none;transform-box:fill-box;transform-origin:center}.bl-node>circle{fill:var(--dsw-alias-bg-elevated);stroke:var(--dsw-alias-border-primary);stroke-width:1.5}.bl-node .bl-node-ring{fill:none;stroke:var(--dsw-alias-border-primary);stroke-width:1;stroke-dasharray:3 4;opacity:.7}.bl-node .bl-node-main{fill-opacity:.72;stroke:rgba(255,255,255,.22);stroke-width:1;filter:drop-shadow(0 5px 14px rgba(90,80,160,.35))}.bl-node .bl-node-sheen{fill:rgba(255,255,255,.14)}.bl-node:hover .bl-node-main,.bl-node:focus-visible .bl-node-main{stroke:var(--dsw-alias-border-focus);stroke-width:1.5}.bl-node.neighbor .bl-node-main{stroke:rgba(255,255,255,.4);stroke-width:1.2}.bl-node.selected .bl-node-main{fill-opacity:.92;stroke:var(--dsw-alias-label-primary);stroke-width:1.5;filter:drop-shadow(0 0 16px rgba(143,123,246,.8))}.bl-node.selected .bl-node-ring{stroke:var(--dsw-alias-label-brand);animation:bl-spin 12s linear infinite}.bl-node text{fill:var(--dsw-alias-label-secondary);font-size:11px;paint-order:stroke;stroke:var(--dsw-alias-bg-base);stroke-width:4px;stroke-linejoin:round}.bl-node.selected text{fill:var(--dsw-alias-label-primary);font-weight:700}.bl-canvas-graph{cursor:crosshair}.bl-radial{padding:28px}.bl-radial-track{fill:none;stroke:var(--dsw-alias-border-secondary);stroke-width:24;opacity:.4}.bl-radial-center{fill:var(--dsw-alias-label-primary);font-size:18px;font-weight:700}.bl-radial-sub{fill:var(--dsw-alias-label-tertiary);font-size:11px}.bl-legend{position:absolute;left:10px;bottom:10px;display:flex;flex-wrap:wrap;gap:3px;padding:4px;border:1px solid var(--dsw-alias-border-secondary);border-radius:6px;background:var(--dsw-alias-bg-base)}.bl-legend button{display:flex;align-items:center;gap:5px;height:26px;padding:0 7px;background:transparent;border-radius:4px;opacity:.48}.bl-legend button.active{background:var(--dsw-alias-bg-selected);opacity:1}.bl-legend i,.bl-relations i{width:15px;height:2px;background:var(--dsw-alias-border-primary)}.bl-legend .theme i{background:repeating-linear-gradient(90deg,var(--dsw-alias-label-secondary) 0 3px,transparent 3px 6px)}.bl-legend .concept i,.bl-relations i.concept{background:var(--dsw-alias-label-link)}.bl-legend .argument i,.bl-relations i.argument{height:3px;background:var(--dsw-alias-label-warning)}.bl-detail{border-left:1px solid var(--dsw-alias-border-secondary);padding:14px}.bl-detail>h2{padding:0;margin:3px 0 10px;font:600 18px/1.25 ui-serif,Georgia,serif;overflow-wrap:anywhere}.bl-detail>h3{margin:18px 0 8px;font-size:12px}.bl-detail>p{color:var(--dsw-alias-label-secondary)}.bl-eyebrow{font-size:11px;color:var(--dsw-alias-label-tertiary)}.bl-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}.bl-stats strong{padding:13px 6px;text-align:center;background:var(--dsw-alias-bg-elevated);border:1px solid var(--dsw-alias-border-secondary);border-radius:12px;font-size:18px}.bl-stats strong span{display:block;font-size:10px;font-weight:400;color:var(--dsw-alias-label-tertiary)}.bl-chips{display:flex;flex-wrap:wrap;gap:5px}.bl-chips span{padding:5px 10px;border:1px solid var(--dsw-alias-border-secondary);border-radius:8px;background:var(--dsw-alias-bg-elevated);font-size:11px;color:var(--dsw-alias-label-secondary)}.bl-relations,.bl-occurrences{display:flex;flex-direction:column;gap:2px}.bl-relations button,.bl-occurrences button{display:grid;grid-template-columns:18px minmax(0,1fr);gap:2px 6px;padding:7px;background:transparent;text-align:left;border-radius:5px}.bl-relations button:hover,.bl-occurrences button:hover{background:var(--dsw-alias-bg-hover)}.bl-relations i{margin-top:7px}.bl-relations small{grid-column:2;color:var(--dsw-alias-label-tertiary)}.bl-occurrences button{grid-template-columns:1fr}.bl-occurrences small{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;color:var(--dsw-alias-label-tertiary)}.bl-primary,.bl-command{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:34px;padding:0 12px;border-radius:10px!important}.bl-primary{margin-top:14px;background:var(--dsw-alias-bg-brand);color:var(--dsw-alias-on-brand)!important;font-weight:600}.bl-command{background:var(--dsw-alias-bg-elevated);border:1px solid var(--dsw-alias-border-secondary)!important}.bl-primary:disabled,.bl-command:disabled{opacity:.45}.bl-muted{color:var(--dsw-alias-label-tertiary)!important}.bl-reader{position:absolute;z-index:10;left:0;right:0;bottom:0;height:36px;border-top:1px solid var(--dsw-alias-border-secondary);background:var(--dsw-alias-bg-base);transition:height .2s ease}.bl-reader.open{height:min(52%,520px);box-shadow:0 -8px 22px var(--dsw-alias-shadow)}.bl-reader-handle{width:100%;height:35px;display:flex;align-items:center;gap:7px;padding:0 12px;background:var(--dsw-alias-bg-base);text-align:left}.bl-reader-handle span{flex:1;font-weight:600}.bl-reader-handle small{color:var(--dsw-alias-label-tertiary)}.bl-reader.open .bl-reader-handle{display:none}.bl-reader-tools{height:38px;display:flex;align-items:center;gap:6px;padding:0 10px;border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-reader-tools>strong{flex:1}.bl-reader-tools>button,.bl-selection-tools button{width:28px;height:28px;display:grid;place-items:center;border-radius:5px;background:transparent}.bl-reader-tools button:hover,.bl-selection-tools button:hover{background:var(--dsw-alias-bg-hover)}.bl-selection-tools{display:flex;padding:2px;border:1px solid var(--dsw-alias-border-secondary);border-radius:6px}.bl-reader-content{height:calc(100% - 38px);overflow:auto;padding:20px max(20px,calc((100% - 760px)/2)) 80px;scroll-behavior:smooth}.bl-reader-content.compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;padding:0;background:var(--dsw-alias-border-secondary)}.bl-reader-content article{min-width:0;padding:20px 26px;background:var(--dsw-alias-bg-base)}.bl-reader-content h2{margin:0 0 18px;font:600 20px/1.3 ui-serif,Georgia,serif}.bl-reader-content p{position:relative;margin:0 0 1em;font:15px/1.8 ui-serif,Georgia,serif;white-space:pre-wrap}.bl-reader-content p.focus{animation:bl-focus 1.3s ease;background:var(--dsw-alias-bg-selected)}.bl-concept-anchor{display:inline;padding:0 1px;background:transparent;border-bottom:1px dashed var(--dsw-alias-label-link)!important;color:inherit}.bl-annotation-count{display:inline-grid;place-items:center;min-width:17px;height:17px;margin-left:5px;border-radius:50%;background:var(--dsw-alias-bg-selected);font:10px ui-sans-serif,system-ui}.bl-word-cloud{width:100%;height:100%;display:flex;align-content:center;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px 18px;padding:10%;overflow:auto}.bl-word-cloud button{font-size:calc(14px * var(--bl-weight));font-weight:calc(450 + var(--bl-row)*40);background:transparent;color:var(--dsw-alias-label-secondary)}.bl-word-cloud button:hover{color:var(--dsw-alias-label-brand)}.bl-banner,.bl-library-error{display:flex;align-items:center;gap:7px;min-height:34px;padding:7px 10px;color:var(--dsw-alias-label-error);background:var(--dsw-alias-bg-danger)}.bl-banner{position:absolute;z-index:20;top:52px;left:0;right:0}.bl-banner button{margin-left:auto;background:transparent}.bl-banner.bl-success{color:var(--dsw-alias-label-success);background:var(--dsw-alias-bg-elevated);border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-banner.bl-success span{overflow-wrap:anywhere}.bl-search-results{position:absolute;z-index:30;top:46px;left:min(45%,480px);width:min(520px,calc(100% - 24px));max-height:min(60vh,480px);overflow:auto;border:1px solid var(--dsw-alias-border-secondary);border-radius:6px;background:var(--dsw-alias-bg-base);box-shadow:0 10px 28px var(--dsw-alias-shadow)}.bl-search-results button{width:100%;display:grid;grid-template-columns:42px minmax(0,1fr);gap:1px 8px;padding:9px 11px;background:transparent;text-align:left;border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-search-results button:hover{background:var(--dsw-alias-bg-hover)}.bl-search-results button>span{grid-row:1/3;font-size:10px;color:var(--dsw-alias-label-tertiary)}.bl-search-results small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-tertiary)}.bl-search-results p{padding:10px}.bl-library{overflow:auto}.bl-library>header{height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-library>header>div{display:flex;align-items:center;gap:8px}.bl-library h1{font-size:16px}.bl-file-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}.bl-empty{height:calc(100% - 58px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center}.bl-empty-mark{width:68px;height:68px;display:grid;place-items:center;margin-bottom:12px;border:1px solid var(--dsw-alias-border-primary);border-radius:50%;background:var(--dsw-alias-bg-elevated)}.bl-empty h2{margin:0;font:600 21px/1.3 ui-serif,Georgia,serif}.bl-empty p{margin:7px 0;color:var(--dsw-alias-label-tertiary)}.bl-book-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;padding:16px}.bl-book-card{position:relative;min-height:118px;border:1px solid var(--dsw-alias-border-secondary);border-radius:7px;background:var(--dsw-alias-bg-elevated);overflow:hidden}.bl-book-card:hover{border-color:var(--dsw-alias-border-primary)}.bl-book-open{width:100%;height:100%;display:grid;grid-template-columns:48px minmax(0,1fr);grid-template-rows:auto auto 8px;gap:3px 9px;padding:14px 38px 14px 14px;text-align:left;background:transparent}.bl-cover{grid-row:1/4;width:44px;height:62px;display:grid;place-items:center;border:1px solid var(--dsw-alias-border-primary);border-radius:4px;background:var(--dsw-alias-bg-base)}.bl-book-open strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bl-book-open small{color:var(--dsw-alias-label-tertiary)}.bl-book-open progress{width:100%;height:3px}.bl-delete{position:absolute;right:7px;top:7px;width:27px;height:27px;display:grid;place-items:center;border-radius:5px;background:transparent;opacity:.42}.bl-delete:hover{opacity:1;background:var(--dsw-alias-bg-danger);color:var(--dsw-alias-label-error)}.bl-job{margin:12px 16px;padding:10px 12px;border:1px solid var(--dsw-alias-border-secondary);border-radius:6px;background:var(--dsw-alias-bg-elevated)}.bl-job>div{display:grid;grid-template-columns:22px minmax(0,1fr);gap:2px 7px}.bl-job span{grid-column:2;color:var(--dsw-alias-label-tertiary)}.bl-job progress{width:100%;height:3px;margin-top:8px}.bl-job.failed{border-color:var(--dsw-alias-border-danger)}.bl-fatal{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-error)}.bl-fatal h2{margin:8px 0 0}.bl-fatal p{max-width:480px}.bl-fatal button{height:32px;padding:0 12px;border-radius:5px;background:var(--dsw-alias-bg-elevated)}.bl-spin{animation:bl-spin .9s linear infinite}@keyframes bl-spin{to{transform:rotate(360deg)}}@keyframes bl-focus{0%,100%{outline-color:transparent}30%{outline:2px solid var(--dsw-alias-border-focus)}}
.bl-icon-command{width:32px;height:32px;display:grid;place-items:center;flex:0 0 auto;border-radius:5px!important;background:transparent}.bl-icon-command:hover,.bl-icon-command.active{background:var(--dsw-alias-bg-selected);color:var(--dsw-alias-label-brand)}.bl-path-controls{position:absolute;z-index:12;top:58px;left:50%;transform:translateX(-50%);width:min(760px,calc(100% - 24px));min-height:42px;display:flex;align-items:center;gap:7px;padding:5px 7px;border:1px solid var(--dsw-alias-border-secondary);border-radius:7px;background:var(--dsw-alias-bg-base);box-shadow:0 8px 24px var(--dsw-alias-shadow)}.bl-path-controls label{min-width:0;display:flex;align-items:center;gap:5px}.bl-path-controls label span{font-size:10px;color:var(--dsw-alias-label-tertiary)}.bl-path-controls select{min-width:110px;max-width:180px;height:28px;border:1px solid var(--dsw-alias-border-secondary);border-radius:4px;background:var(--dsw-alias-bg-elevated)}.bl-path-controls output{margin-left:auto;white-space:nowrap;color:var(--dsw-alias-label-secondary)}.bl-path-controls output.empty{color:var(--dsw-alias-label-error)}.bl-path-controls>button{width:28px;height:28px;display:grid;place-items:center;border-radius:4px;background:transparent}.bl-edge,.bl-node{transition:opacity .14s ease}.bl-edge.path{stroke:var(--dsw-alias-label-brand);stroke-width:3;opacity:1}.bl-edge.dimmed,.bl-node.dimmed{opacity:.12}.bl-node.path circle,.bl-node.reading circle{fill:var(--dsw-alias-bg-selected);stroke:var(--dsw-alias-border-focus);stroke-width:3}.bl-node.reading circle{animation:bl-breathe 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.bl-node.group-0 .bl-node-main{fill:var(--dsw-alias-label-link)}.bl-node.group-1 .bl-node-main{fill:var(--dsw-alias-label-brand)}.bl-node.group-2 .bl-node-main{fill:var(--dsw-alias-label-warning)}.bl-node.group-3 .bl-node-main{fill:var(--dsw-alias-label-success)}.bl-node.group-4 .bl-node-main{fill:var(--dsw-alias-label-secondary)}.bl-node.group-5 .bl-node-main{fill:var(--dsw-alias-label-link)}@keyframes bl-breathe{50%{transform:scale(1.16)}}
.bl-preview{width:100%;height:100%;overflow:auto;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font:13px/1.45 ui-sans-serif,system-ui,sans-serif}.bl-preview>header{position:sticky;z-index:5;top:0;min-height:64px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 16px;border-bottom:1px solid var(--dsw-alias-border-secondary);background:var(--dsw-alias-bg-base)}.bl-preview>header>div{display:flex;align-items:center;gap:9px}.bl-preview h1{margin:0;font-size:16px}.bl-preview header small{color:var(--dsw-alias-label-tertiary)}.bl-preview .bl-primary{margin-top:0}.bl-preview-list{max-width:1080px;margin:0 auto;padding:14px}.bl-preview-row{display:grid;grid-template-columns:28px minmax(230px,1fr) minmax(190px,1fr) 96px;align-items:center;gap:10px;min-height:88px;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-preview-row:hover{background:var(--dsw-alias-bg-hover)}.bl-preview-fields{display:grid;grid-template-columns:minmax(140px,1fr) 72px;gap:7px}.bl-preview-fields label{display:grid;gap:3px}.bl-preview-fields label>span{font-size:10px;color:var(--dsw-alias-label-tertiary)}.bl-preview-fields input,.bl-preview-fields select{width:100%;height:30px;border:1px solid var(--dsw-alias-border-secondary);border-radius:4px;padding:0 7px;background:var(--dsw-alias-bg-elevated);color:var(--dsw-alias-label-primary)}.bl-preview-meta{min-width:0;display:flex;flex-wrap:wrap;gap:4px 10px;color:var(--dsw-alias-label-tertiary)}.bl-preview-meta p{flex-basis:100%;margin:3px 0 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bl-preview-actions{display:flex;justify-content:flex-end;gap:3px}.bl-preview-actions button{width:28px;height:28px;display:grid;place-items:center;border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary)}.bl-preview-actions button:hover{background:var(--dsw-alias-bg-selected)}.bl-preview-actions button:disabled{opacity:.25}
.bl-radial-wrap{position:relative;width:100%;height:100%}.bl-radial-modes{position:absolute;z-index:2;top:10px;left:50%;transform:translateX(-50%);display:flex;padding:2px;border:1px solid var(--dsw-alias-border-secondary);border-radius:6px;background:var(--dsw-alias-bg-base)}.bl-radial-modes button{height:27px;padding:0 9px;border-radius:4px;background:transparent}.bl-radial-modes button.active{background:var(--dsw-alias-bg-selected);color:var(--dsw-alias-label-brand)}.bl-word-workspace{width:100%;height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);background:var(--dsw-alias-bg-base)}.bl-word-select{display:flex;gap:4px;overflow:auto;padding:8px;border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-word-select label{flex:0 0 auto;max-width:180px;height:28px;display:flex;align-items:center;padding:0 8px;border:1px solid var(--dsw-alias-border-secondary);border-radius:4px;background:var(--dsw-alias-bg-elevated)}.bl-word-select label.active{border-color:var(--dsw-alias-border-focus);background:var(--dsw-alias-bg-selected)}.bl-word-select input{position:absolute;opacity:0}.bl-word-select span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bl-word-columns{min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:var(--dsw-alias-border-secondary)}.bl-word-columns.columns-1{grid-template-columns:1fr}.bl-word-columns.columns-2{grid-template-columns:repeat(2,minmax(0,1fr))}.bl-word-columns>section{min-width:0;min-height:0;display:grid;grid-template-rows:34px minmax(0,1fr);background:var(--dsw-alias-bg-base)}.bl-word-columns h2{margin:0;padding:8px 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}.bl-word-cloud button.shared{color:var(--dsw-alias-label-brand);text-decoration:underline;text-decoration-style:dotted}.bl-processing{position:absolute;z-index:11;top:58px;right:12px;display:flex;align-items:center;gap:6px;padding:6px 9px;border:1px solid var(--dsw-alias-border-secondary);border-radius:5px;background:var(--dsw-alias-bg-base)}.bl-annotation-settings{position:absolute;z-index:14;top:54px;right:10px;width:240px;padding:8px;border:1px solid var(--dsw-alias-border-secondary);border-radius:7px;background:var(--dsw-alias-bg-base);box-shadow:0 8px 24px var(--dsw-alias-shadow)}.bl-annotation-settings header,.bl-annotation-settings>div{display:flex;align-items:center;justify-content:space-between;min-height:32px}.bl-annotation-settings header{border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-annotation-settings header button{width:26px;height:26px;display:grid;place-items:center;background:transparent}.bl-annotation-settings>div>div{display:flex;gap:5px}.bl-annotation-settings>div button{width:22px;height:22px;border-radius:50%!important;background:var(--bl-annotation-color);box-shadow:0 0 0 1px var(--dsw-alias-border-primary)}.bl-annotation-settings>div button.active{box-shadow:0 0 0 2px var(--dsw-alias-bg-base),0 0 0 4px var(--dsw-alias-border-focus)}[data-color=brand]{--bl-annotation-color:var(--dsw-alias-label-brand)}[data-color=success]{--bl-annotation-color:var(--dsw-alias-label-success)}[data-color=warning]{--bl-annotation-color:var(--dsw-alias-label-warning)}[data-color=error]{--bl-annotation-color:var(--dsw-alias-label-error)}.bl-annotation{background:color-mix(in srgb,var(--bl-annotation-color) 20%,transparent);color:inherit;border-radius:2px}.bl-annotation.underline{background:transparent;border-bottom:2px solid var(--bl-annotation-color)}.bl-annotation.comment{background:color-mix(in srgb,var(--bl-annotation-color) 14%,transparent);text-decoration:underline;text-decoration-style:dotted;text-decoration-color:var(--bl-annotation-color)}.bl-annotation.concept{box-shadow:inset 0 -2px var(--bl-annotation-color)}
@media(max-width:1000px){.bl-workspace{grid-template-columns:minmax(150px,190px) minmax(320px,1fr)}.bl-detail{position:absolute;z-index:8;right:0;top:52px;bottom:36px;width:min(320px,86vw);box-shadow:-8px 0 22px var(--dsw-alias-shadow)}.bl-progress-control .bl-toggle{display:none}.bl-view-tabs button span{display:none}.bl-search{max-width:none}.bl-preview-row{grid-template-columns:28px minmax(210px,1fr) minmax(160px,1fr);}.bl-preview-actions{grid-column:2/4}}
@media(max-width:720px){.bl-toolbar{gap:4px;padding:0 6px}.bl-book-button{min-width:0;width:42px;padding:0 10px}.bl-book-button span,.bl-book-button>svg:last-child{display:none}.bl-view-tabs button{width:31px;justify-content:center;padding:0}.bl-search{min-width:80px}.bl-progress-control{display:none}.bl-workspace{display:block}.bl-tree{position:absolute;z-index:7;left:0;top:52px;bottom:36px;width:min(260px,80vw);display:none}.bl-detail{top:52px}.bl-reader.open{height:72%}.bl-reader-content.compare{grid-template-columns:1fr}.bl-legend{right:6px;left:6px}.bl-legend button{flex:1;justify-content:center}.bl-search-results{left:8px;right:8px;width:auto}.bl-book-grid{grid-template-columns:1fr}.bl-canvas{height:100%}.bl-path-controls{align-items:stretch;flex-wrap:wrap}.bl-path-controls>svg{display:none}.bl-path-controls label{flex:1 1 42%}.bl-path-controls select{width:100%;min-width:0}.bl-preview>header{align-items:flex-start;flex-direction:column}.bl-preview-row{grid-template-columns:28px minmax(0,1fr)}.bl-preview-meta,.bl-preview-actions{grid-column:2}.bl-preview-fields{grid-template-columns:minmax(0,1fr) 66px}.bl-word-columns,.bl-word-columns.columns-2{grid-template-columns:1fr;overflow:auto}.bl-word-columns>section{min-height:340px}.bl-radial-modes button{padding:0 6px;font-size:11px}}
@media(prefers-reduced-motion:reduce){.bl-reader,.bl-toggle span:after,.bl-edge,.bl-node{transition:none}.bl-spin,.bl-node.reading circle{animation:none}.bl-reader-content{scroll-behavior:auto}}
.bl-path-controls{position:relative;top:auto;left:auto;transform:none;margin:6px auto}.bl-shell.path-open .bl-workspace{height:calc(100% - 106px)}
@media(max-width:720px){.bl-shell.path-open .bl-workspace{height:calc(100% - 154px)}}
.bl-entry{position:relative;overflow:auto}.bl-entry-header{height:58px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 18px;border-bottom:1px solid var(--dsw-alias-border-secondary)}.bl-entry-header>div{display:flex;align-items:center;gap:8px}.bl-entry h1{font-size:16px}.bl-entry-actions{display:flex;gap:8px;padding:0 12px 12px}.bl-entry-actions .bl-command{flex:1;height:30px;padding:0 10px}.bl-entry .bl-book-card{min-height:0}.bl-entry .bl-book-open{padding-bottom:12px}
.bl-tree-scroll{width:100%;height:100%;overflow:auto;min-width:0;min-height:0}.bl-tree-scroll .bl-graph{display:block;width:max-content;min-width:100%;height:auto}
.bl-tip{fill:var(--dsw-alias-bg-elevated);stroke:var(--dsw-alias-border-primary);stroke-width:1;rx:8}.bl-tip-t{fill:var(--dsw-alias-label-primary);font-size:11px;font-weight:600}.bl-tip-s{fill:var(--dsw-alias-label-tertiary);font-size:9.5px}.bl-node.neighbor{opacity:.95}
/* 流程靶图 */
.bl-loop-wrap{position:relative;width:100%;height:100%}.bl-loop-svg{display:block;width:100%;height:100%}.bl-loop-track{fill:none;stroke:var(--dsw-alias-border-secondary);stroke-width:2;opacity:.5}.bl-loop-node{cursor:pointer}.bl-loop-node .bl-loop-card{fill:var(--dsw-alias-bg-elevated);stroke:var(--dsw-alias-border-primary);stroke-width:1.2;rx:10}.bl-loop-node.selected .bl-loop-card{stroke:var(--dsw-alias-label-brand);filter:drop-shadow(0 0 12px rgba(143,123,246,.7))}.bl-loop-node.dimmed{opacity:.28}.bl-loop-title{fill:var(--dsw-alias-label-primary);font-size:11px;font-weight:600}.bl-loop-sub{fill:var(--dsw-alias-label-tertiary);font-size:9px}.bl-loop-center{fill:var(--dsw-alias-label-primary);font-size:17px;font-weight:700}.bl-loop-center-sub{fill:var(--dsw-alias-label-tertiary);font-size:10px}.bl-loop-note{fill:var(--dsw-alias-label-secondary);font-size:10px}.bl-loop-arrow{stroke:var(--dsw-alias-label-brand);stroke-width:1.4;fill:none;opacity:.7}
/* 概念分组胶囊墙 */
.bl-concept-wall{display:flex;flex-direction:column;gap:14px;padding:2px 0}.bl-wall-group h3{margin:0 0 7px;font-size:11px;color:var(--dsw-alias-label-tertiary);font-weight:600}.bl-wall-chips{display:flex;flex-wrap:wrap;gap:6px}.bl-wall-chip{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border:1px solid var(--dsw-alias-border-secondary);border-radius:14px;background:var(--dsw-alias-bg-elevated);font-size:12px;color:var(--dsw-alias-label-secondary)}.bl-wall-chip:hover{background:var(--dsw-alias-bg-hover);border-color:var(--dsw-alias-border-focus)}.bl-wall-chip.active{background:var(--dsw-alias-bg-selected);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-brand)}.bl-wall-chip small{font-size:9px;color:var(--dsw-alias-label-tertiary)}.bl-wall-more{margin-top:2px;color:var(--dsw-alias-label-link);background:transparent;font-size:11px}.bl-pair-badge{display:inline-grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border-radius:5px;background:var(--dsw-alias-bg-selected);color:var(--dsw-alias-label-warning);font-size:9px}
/* 边关系标签 */
.bl-edge-label{fill:var(--dsw-alias-label-tertiary);font-size:9px}.bl-edge-label-bg{fill:var(--dsw-alias-bg-base);opacity:.85}
/* 详情卡分层 */
.bl-detail-section{margin-top:16px}.bl-detail-section>h3{margin:0 0 8px;font-size:12px}.bl-detail-lead{color:var(--dsw-alias-label-secondary);margin:6px 0 0}.bl-detail-meta-row{display:flex;flex-wrap:wrap;gap:8px 16px;margin:8px 0}.bl-detail-meta-row>div{display:flex;flex-direction:column;gap:2px}.bl-detail-meta-row span{font-size:10px;color:var(--dsw-alias-label-tertiary)}.bl-detail-meta-row strong{font-size:12px;font-weight:600}.bl-step-list{display:flex;flex-direction:column;gap:3px}.bl-step-item{display:grid;grid-template-columns:22px minmax(0,1fr);gap:2px 8px;padding:7px;background:transparent;text-align:left;border-radius:6px}.bl-step-item:hover{background:var(--dsw-alias-bg-hover)}.bl-step-item.active{background:var(--dsw-alias-bg-selected)}.bl-step-num{display:grid;place-items:center;width:20px;height:20px;border:1px solid var(--dsw-alias-border-secondary);border-radius:50%;font-size:10px;color:var(--dsw-alias-label-tertiary)}.bl-step-item.active .bl-step-num{border-color:var(--dsw-alias-label-brand);color:var(--dsw-alias-label-brand)}.bl-step-title{font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bl-step-hint{grid-column:2;font-size:10px;color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 段落类型分色 */
.bl-reader-content p.role-concept{border-left:2px solid var(--dsw-alias-label-brand);padding-left:10px}.bl-reader-content p.role-example{border-left:2px solid var(--dsw-alias-label-link);padding-left:10px}.bl-reader-content p.role-contrast{border-left:2px solid var(--dsw-alias-label-warning);padding-left:10px}.bl-reader-content p.role-other{border-left:2px solid var(--dsw-alias-label-tertiary);padding-left:10px;opacity:.82}.bl-role-tag{display:inline-block;margin-right:6px;padding:1px 6px;border-radius:6px;font-size:9px;vertical-align:1px}.bl-role-tag.concept{background:color-mix(in srgb,var(--dsw-alias-label-brand) 18%,transparent);color:var(--dsw-alias-label-brand)}.bl-role-tag.example{background:color-mix(in srgb,var(--dsw-alias-label-link) 18%,transparent);color:var(--dsw-alias-label-link)}.bl-role-tag.contrast{background:color-mix(in srgb,var(--dsw-alias-label-warning) 18%,transparent);color:var(--dsw-alias-label-warning)}.bl-role-tag.other{background:var(--dsw-alias-bg-elevated);color:var(--dsw-alias-label-tertiary)}
/* 阅读阶段标签 */
.bl-stage{display:inline-flex;align-items:center;padding:2px 9px;border:1px solid var(--dsw-alias-border-secondary);border-radius:10px;font-size:10px;color:var(--dsw-alias-label-secondary)}.bl-stage.mid{border-color:var(--dsw-alias-label-brand);color:var(--dsw-alias-label-brand)}.bl-stage.done{color:var(--dsw-alias-label-success)}
/* 关系清单 */
.bl-relation-list{display:flex;flex-direction:column;gap:2px}.bl-relation-list button{display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:2px 7px;padding:7px;background:transparent;text-align:left;border-radius:6px}.bl-relation-list button:hover{background:var(--dsw-alias-bg-hover)}.bl-relation-list i{margin-top:7px}.bl-relation-list small{color:var(--dsw-alias-label-tertiary);font-size:10px}
`;
    }
  });

  // src/entry-panel.jsx
  var entry_panel_exports = {};
  __export(entry_panel_exports, {
    createBookLoomPlugin: () => createBookLoomPlugin
  });
  function externalBase() {
    const base = window.__DSH_TRANSPORT__?.streamBaseUrl;
    return typeof base === "string" && base ? base.replace(/\/+$/, "") : "";
  }
  function externalUrl(path) {
    const base = externalBase();
    return base ? `${base}${API}${path}` : `${API}${path}`;
  }
  function messageOf(reason) {
    return reason?.message || String(reason || "\u672A\u77E5\u9519\u8BEF");
  }
  async function entryApi(path, options = {}) {
    const init = { method: options.method || "GET", headers: {} };
    if (options.body !== void 0) {
      init.body = JSON.stringify(options.body);
      init.headers["content-type"] = "application/json";
    }
    const response = await fetch(`${API}${path}`, init);
    const payload = await response.json().catch(() => ({ success: false, code: "INVALID_RESPONSE", message: `HTTP ${response.status}` }));
    if (!response.ok || !payload.success) {
      const error = new Error(payload.message || `HTTP ${response.status}`);
      error.code = payload.code;
      error.data = payload.data;
      throw error;
    }
    return payload.data;
  }
  function EntryPanel() {
    const [state, setState] = useState({ books: [], jobs: [] });
    const [error, setError] = useState("");
    const [note, setNote] = useState("");
    const [exportingId, setExportingId] = useState("");
    const load = useCallback(async () => {
      try {
        setState(await entryApi("/state"));
      } catch (reason) {
        setError(messageOf(reason));
      }
    }, []);
    useEffect(() => {
      load();
    }, [load]);
    async function handleExport(id, title) {
      setError("");
      setNote("");
      setExportingId(id);
      try {
        const saved = await entryApi(`/books/${encodeURIComponent(id)}/export.file`);
        const mb = (saved.size / 1024 / 1024).toFixed(1);
        setNote(`\u79BB\u7EBF\u7F51\u9875\u5DF2\u4FDD\u5B58\uFF1A${saved.fileName}\uFF08${mb} MB\uFF09${saved.path}`);
      } catch (reason) {
        setError(`\u5BFC\u51FA\u5931\u8D25\uFF1A${messageOf(reason)}`);
      } finally {
        setExportingId("");
      }
    }
    async function openExternal(path) {
      try {
        if (path === "/ui") await entryApi("/ui/open");
        else {
          const match = path.match(/^\/ui\/([^/]+)$/);
          if (match) await entryApi(`/books/${match[1]}/open`);
        }
      } catch {
        window.open(externalUrl(path), "_blank", "noopener,noreferrer");
      }
    }
    const runningJobs = (state.jobs || []).filter((job) => job.status === "running" || job.status === "queued" || job.stage);
    return /* @__PURE__ */ React.createElement("main", { className: "bl-entry" }, /* @__PURE__ */ React.createElement("header", { className: "bl-entry-header" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(BookOpenText, { size: 22 }), /* @__PURE__ */ React.createElement("h1", null, "\u4E66\u8109")), /* @__PURE__ */ React.createElement("button", { className: "bl-command", onClick: () => openExternal("/ui"), title: "\u5728\u72EC\u7ACB\u7F51\u9875\u4E2D\u5BFC\u5165\u4E0E\u7BA1\u7406" }, /* @__PURE__ */ React.createElement(ExternalLink, { size: 16 }), /* @__PURE__ */ React.createElement("span", null, "\u7F51\u9875\u4E2D\u5BFC\u5165 / \u7BA1\u7406"))), error && /* @__PURE__ */ React.createElement("div", { className: "bl-banner", role: "alert" }, /* @__PURE__ */ React.createElement(CircleAlert, { size: 16 }), /* @__PURE__ */ React.createElement("span", null, error), /* @__PURE__ */ React.createElement("button", { onClick: () => setError(""), title: "\u5173\u95ED" }, /* @__PURE__ */ React.createElement(X, { size: 15 }))), note && /* @__PURE__ */ React.createElement("div", { className: "bl-banner bl-success", role: "status" }, /* @__PURE__ */ React.createElement(FileDown, { size: 16 }), /* @__PURE__ */ React.createElement("span", null, note), /* @__PURE__ */ React.createElement("button", { onClick: () => setNote(""), title: "\u5173\u95ED" }, /* @__PURE__ */ React.createElement(X, { size: 15 }))), runningJobs.map((job) => /* @__PURE__ */ React.createElement("section", { key: job.id, className: `bl-job ${job.status}` }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(LoaderCircle, { className: "bl-spin", size: 18 }), /* @__PURE__ */ React.createElement("strong", null, job.filename), /* @__PURE__ */ React.createElement("span", null, "\u6B63\u5728\u89E3\u6790")))), state.books.length === 0 ? /* @__PURE__ */ React.createElement("section", { className: "bl-empty" }, /* @__PURE__ */ React.createElement("div", { className: "bl-empty-mark" }, /* @__PURE__ */ React.createElement(Waypoints, { size: 34 })), /* @__PURE__ */ React.createElement("h2", null, "\u8FD8\u6CA1\u6709\u5BFC\u5165\u4E66\u7C4D"), /* @__PURE__ */ React.createElement("p", null, "\u5728\u72EC\u7ACB\u7F51\u9875\u4E2D\u5BFC\u5165 EPUB\u3001Markdown\u3001TXT \u6216\u542B\u6587\u672C\u5C42\u7684 PDF\uFF0C\u518D\u56DE\u5230\u8FD9\u91CC\u6253\u5F00\u4E92\u52A8\u5730\u56FE\u3002"), /* @__PURE__ */ React.createElement("button", { className: "bl-primary", onClick: () => openExternal("/ui") }, /* @__PURE__ */ React.createElement(ExternalLink, { size: 16 }), "\u6253\u5F00\u4E66\u8109\u7F51\u9875")) : /* @__PURE__ */ React.createElement("section", { className: "bl-book-grid" }, state.books.map((item) => /* @__PURE__ */ React.createElement("article", { className: "bl-book-card", key: item.id }, /* @__PURE__ */ React.createElement("button", { className: "bl-book-open", onClick: () => openExternal(`/ui/${encodeURIComponent(item.id)}`) }, /* @__PURE__ */ React.createElement("span", { className: "bl-cover" }, /* @__PURE__ */ React.createElement(BookOpen, { size: 25 })), /* @__PURE__ */ React.createElement("strong", null, item.title), /* @__PURE__ */ React.createElement("small", null, item.chapterCount, " \u7AE0 \xB7 ", item.conceptCount, " \u4E2A\u6982\u5FF5"), /* @__PURE__ */ React.createElement("progress", { value: item.progress || 0, max: "1" })), /* @__PURE__ */ React.createElement("div", { className: "bl-entry-actions" }, /* @__PURE__ */ React.createElement("button", { className: "bl-command", onClick: () => openExternal(`/ui/${encodeURIComponent(item.id)}`), title: "\u5728\u72EC\u7ACB\u7F51\u9875\u6253\u5F00\u672C\u4E66\u4E92\u52A8\u5730\u56FE" }, /* @__PURE__ */ React.createElement(ExternalLink, { size: 15 }), /* @__PURE__ */ React.createElement("span", null, "\u6253\u5F00\u7F51\u9875")), /* @__PURE__ */ React.createElement("button", { className: "bl-command", disabled: exportingId === item.id, onClick: () => handleExport(item.id, item.title), title: "\u5BFC\u51FA\u79BB\u7EBF\u81EA\u5305\u542B HTML" }, /* @__PURE__ */ React.createElement(FileDown, { size: 15 }), /* @__PURE__ */ React.createElement("span", null, exportingId === item.id ? "\u5BFC\u51FA\u4E2D\u2026" : "\u5BFC\u51FA HTML")))))));
  }
  function installStyles(ctx) {
    const style = document.createElement("style");
    style.dataset.bookLoom = "true";
    style.textContent = STYLES;
    document.head.append(style);
    ctx.effect(() => () => style.remove(), "dsh-book-loom: styles");
  }
  function createBookLoomPlugin() {
    const inject = ["slots", "layout"];
    function apply(ctx) {
      installStyles(ctx);
      ctx.slots.inject("main", () => {
        const dispose = ctx.slots.register({ name: "main", key: "book-loom" }, () => /* @__PURE__ */ React.createElement(EntryPanel, null));
        return () => {
          ctx.layout.selectPanel(null);
          dispose();
        };
      });
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
        name: "sidebar.panellist",
        id: "book-loom",
        order: 24,
        label: "\u4E66\u8109"
      }, ({ size }) => /* @__PURE__ */ React.createElement(BookOpenText, { size })));
    }
    return { inject, apply };
  }
  var React, useCallback, useEffect, useState, API;
  var init_entry_panel = __esm({
    "src/entry-panel.jsx"() {
      init_lucide_react();
      init_styles();
      React = require_react_shim();
      ({ useCallback, useEffect, useState } = React);
      API = "/api/dsh-book-loom";
    }
  });

  // src/client-entry.js
  window.__ModuleLoader__.load({
    id: "@local/dsh-book-loom",
    factory(hostRequire) {
      globalThis.__BOOK_LOOM_REACT__ = hostRequire("react");
      const { createBookLoomPlugin: createBookLoomPlugin2 } = (init_entry_panel(), __toCommonJS(entry_panel_exports));
      return createBookLoomPlugin2();
    }
  });
})();
