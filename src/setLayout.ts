import { motionValue, springValue, styleEffect } from "motion";
import gsap from "gsap";
import { Draggable } from "gsap/dist/Draggable";
import { Flip } from "gsap/dist/Flip";
import { InertiaPlugin } from "gsap/dist/InertiaPlugin";
type Bounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};
type ItemsType = {
  column: HTMLDivElement;
  products: NodeListOf<HTMLDivElement>;
};
gsap.registerPlugin(Draggable, Flip, InertiaPlugin);
export default class setLayout {
  private grid_wrapper: HTMLElement = document.querySelector(
    ".grid-wrapper",
  ) as HTMLElement;
  private grid: HTMLElement = document.querySelector(".grid") as HTMLElement;
  private currentRightColumn: HTMLElement = document.querySelector(
    ".column:last-child",
  ) as HTMLElement;
  private currentLeftColumn: HTMLElement = document.querySelector(
    ".column:first-child",
  ) as HTMLElement;
  private currentTopRow: HTMLElement = document.querySelector(
    ".column:first-child .product:first-child",
  ) as HTMLElement;
  private currentBottomRow: HTMLElement = document.querySelector(
    ".column:first-child .product:last-child",
  ) as HTMLElement;
  private columns: NodeListOf<HTMLDivElement> =
    document.querySelectorAll<HTMLDivElement>(".column");
  private itemsArray: Array<ItemsType> = [];

  private dom: HTMLElement = document.querySelector(
    ".container",
  ) as HTMLElement;
  private details: HTMLElement = document.querySelector(
    ".details",
  ) as HTMLElement;
  private currentProduct: HTMLElement | null = null;
  private originalParent: HTMLElement | null = null;
  private detailsThumb: HTMLElement = document.querySelector(
    ".details__thumb",
  ) as HTMLElement;
  private close: HTMLElement = document.querySelector("#close") as HTMLElement;
  private products: NodeListOf<HTMLDivElement> =
    document.querySelectorAll<HTMLDivElement>(".product > div > [data-type]");

  private products_deco: NodeListOf<HTMLDivElement> =
    document.querySelectorAll<HTMLDivElement>(".product > div > div");
  private draggable!: Draggable;
  private movingFlag: boolean = false;
  private resizeTimer: number | null = null;
  private delayTime: number = 500;
  constructor() {
    this.onDrag = this.onDrag.bind(this);
    this.products.forEach((el, index) => {
      if (el.dataset.type !== "logo") {
        const parent_0 = el.parentNode! as HTMLElement;
        const parent_1 = parent_0.parentNode! as HTMLElement;
        const parent_2 = parent_1.parentNode! as HTMLElement;
        if (parent_1 && parent_2) {
          // const id =
          //   parseInt(parent_2.dataset.x || "0") * 10 +
          //   parseInt(parent_1.dataset.y || "0");
          if (el.dataset.type == "vertical") {
            el.style.backgroundImage = `url(https://picsum.photos/id/${index}/200/400)`;
          } else {
            el.style.backgroundImage = `url(https://picsum.photos/id/${index}/400/200)`;
          }
        }
      }
    });
    this.intro();
  }
  public intro() {
    const timeline = gsap.timeline();

    timeline.set(this.dom, { scale: 0.5 });
    timeline.set(this.products_deco, {
      scale: 0.1,
      opacity: 0,
    });

    timeline.to(this.products_deco, {
      scale: 1,
      opacity: 1,
      duration: 0.6,
      ease: "power3.out",
      stagger: { amount: 1.2, from: "random" },
    });
    timeline.to(this.dom, {
      scale: 1,
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        this.dom.style.overflow = "hidden";

        this.setupDraggable();
        this.setWheelScroll();
        this.setObserver(this.products_deco);
        this.setClick(this.products);
        this.setMouseTrack();

        this.setResize();
      },
    });
  }
  public getItems() {
    this.columns.forEach((column) => {
      let products = column.querySelectorAll<HTMLDivElement>(
        ".product",
      ) as NodeListOf<HTMLDivElement>;
      let tempObj = {
        column: column,
        products: products,
      } as ItemsType;
      this.itemsArray.push(tempObj);
    });
  }
  public setupDraggable() {
    this.getItems();
    this.draggable = Draggable.create(this.grid_wrapper, {
      type: "x,y",
      // bounds: {
      //   minX: -0.5 * (window.innerWidth - this.grid.clientWidth),
      //   maxX: 0.5 * (window.innerWidth - this.grid.clientWidth),
      //   minY: -0.5 * (window.innerHeight - this.grid.clientHeight),
      //   maxY: 0.5 * (window.innerHeight - this.grid.clientHeight),
      // },
      inertia: true,
      allowEventDefault: true,
      edgeResistance: 0.9,
    })[0];
    this.draggable.addEventListener("drag", this.onDrag);
    this.draggable.addEventListener("throwupdate", this.onDrag);
  }

  private onDrag() {
    if (
      this.currentRightColumn.getBoundingClientRect().right -
        this.dom.getBoundingClientRect().right <
      0
    ) {
      // console.log("右　生成");
      const child_last_x = this.grid.querySelector(
        ".column:last-child",
      ) as HTMLDivElement;
      const num_last = parseInt(child_last_x.dataset.x || "0");
      const num_last_new = num_last + 1;
      const child_first_x = this.grid.querySelector(
        ".column:first-child",
      ) as HTMLDivElement;
      const child_second_x = this.grid.querySelector(
        ".column:nth-child(2)",
      ) as HTMLDivElement;
      child_first_x.dataset.x = num_last_new.toString();
      child_first_x.style.left = `calc((${this.pd().num}${this.pd().unit} * 2 + ${this.base().num}${this.base().unit}) * ${num_last_new})`;

      this.currentLeftColumn = child_second_x;
      this.grid.append(child_first_x);
      this.currentRightColumn = child_first_x;
    }
    if (
      this.currentLeftColumn.getBoundingClientRect().left -
        this.dom.getBoundingClientRect().left >
      0
    ) {
      // console.log("左　生成");
      const child_first_x = this.grid.querySelector(
        ".column:first-child",
      ) as HTMLDivElement;
      const num_first = parseInt(child_first_x.dataset.x || "0");
      const num_first_new = num_first - 1;
      const child_last_x = this.grid.querySelector(
        ".column:last-child",
      ) as HTMLDivElement;
      const child_lastsecond_x = this.grid.querySelector(
        ".column:nth-last-child(2)",
      ) as HTMLDivElement;
      child_last_x.dataset.x = num_first_new.toString();
      child_last_x.style.left = `calc((${this.pd().num}${this.pd().unit} * 2 + ${this.base().num}${this.base().unit}) * ${num_first_new})`;
      this.currentRightColumn = child_lastsecond_x;
      this.grid.prepend(child_last_x);
      this.currentLeftColumn = child_last_x;
    }
    if (
      this.currentTopRow.getBoundingClientRect().top -
        this.dom.getBoundingClientRect().top >
      0
    ) {
      // console.log("上　生成");

      this.itemsArray.forEach((item, index) => {
        const child_first_y = item.column.querySelector(
          ".product:first-child",
        ) as HTMLDivElement;
        const num_first = parseInt(child_first_y.dataset.y || "0");
        const num_first_new = num_first - 1;
        const child_last_y = item.column.querySelector(
          ".product:last-child",
        ) as HTMLDivElement;
        const child_lastsecond_y = item.column.querySelector(
          ".product:nth-last-child(2)",
        ) as HTMLDivElement;
        child_last_y.dataset.y = num_first_new.toString();
        child_last_y.style.top = `calc((${this.pd().num}${this.pd().unit} * 2 + ${this.base().num}${this.base().unit}) * ${num_first_new})`;
        if (index == 0) {
          this.currentBottomRow = child_lastsecond_y;
        }
        item.column.prepend(child_last_y);
        if (index == 0) {
          this.currentTopRow = child_last_y;
        }
      });
    }
    if (
      this.currentBottomRow.getBoundingClientRect().bottom -
        this.dom.getBoundingClientRect().bottom <
      0
    ) {
      // console.log("下　生成");
      this.itemsArray.forEach((item, index) => {
        const child_last_y = item.column.querySelector(
          ".product:last-child",
        ) as HTMLDivElement;
        const num_last = parseInt(child_last_y.dataset.y || "0");
        const num_last_new = num_last + 1;
        const child_first_y = item.column.querySelector(
          ".product:first-child",
        ) as HTMLDivElement;
        const child_second_y = item.column.querySelector(
          ".product:nth-child(2)",
        ) as HTMLDivElement;
        child_first_y.dataset.y = num_last_new.toString();
        child_first_y.style.top = `calc((${this.pd().num}${this.pd().unit} * 2 + ${this.base().num}${this.base().unit}) * ${num_last_new})`;
        if (index == 0) {
          this.currentTopRow = child_second_y;
        }
        item.column.append(child_first_y);
        if (index == 0) {
          this.currentBottomRow = child_first_y;
        }
      });
    }
  }
  public setWheelScroll() {
    window.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();

        const deltaX = -e.deltaX * 7;
        const deltaY = -e.deltaY * 7;

        const currentX = parseInt(
          gsap.getProperty(this.grid_wrapper, "x").toString(),
        );
        const currentY = parseInt(
          gsap.getProperty(this.grid_wrapper, "y").toString(),
        );

        const newX = currentX + deltaX;
        const newY = currentY + deltaY;

        const bounds = this.draggable.vars.bounds as Bounds;
        if (typeof bounds == "undefined" || bounds == null) {
          return;
        }

        const clampedX = Math.max(bounds.minX, Math.min(bounds.maxX, newX));
        const clampedY = Math.max(bounds.minY, Math.min(bounds.maxY, newY));

        gsap.to(this.grid_wrapper, {
          x: clampedX,
          y: clampedY,
          duration: 0.3,
          ease: "power3.out",
        });
      },
      { passive: false },
    );
  }
  public observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.target === this.currentProduct) return;
        if (entry.isIntersecting) {
          gsap.to(entry.target, {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            ease: "power2.out",
          });
        } else {
          gsap.to(entry.target, {
            opacity: 0,
            scale: 0.5,
            duration: 0.5,
            ease: "power2.in",
          });
        }
      });
    },
    { root: null, threshold: 0.1 },
  );
  public setObserver(targets: NodeListOf<HTMLDivElement>) {
    targets.forEach((product) => {
      this.observer.observe(product);
    });
  }
  public setClick(targets: NodeListOf<HTMLDivElement>) {
    targets.forEach((product) => {
      product.addEventListener("click", () => {
        this.showDetails(product);
      });
    });
    this.close.addEventListener("click", () => {
      this.unFlipProduct();
    });
  }
  public showDetails(product: HTMLElement) {
    if (this.movingFlag) return;
    this.movingFlag = true;
    this.close.classList.add("active");
    gsap.to(this.dom, {
      x: "-50vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(this.close, {
      x: "-50vw",
      duration: 1.2,
      ease: "power3.inOut",
    });

    gsap.to(this.details, {
      x: "-50vw",
      duration: 1.2,
      ease: "power3.inOut",
    });

    this.flipProduct(product);
  }
  public hideDetails(product: HTMLElement) {
    this.close.classList.remove("active");
    gsap.to(this.dom, {
      x: "0vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(this.close, {
      x: "0vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(this.details, {
      x: "0vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    const state = Flip.getState(product);
    if (this.originalParent) {
      this.originalParent.appendChild(product);
    }
    Flip.from(state, {
      absolute: true,
      duration: 1.2,
      ease: "power3.inOut",
    });

    this.currentProduct = null;
    this.originalParent = null;
  }
  public flipProduct(product: HTMLElement) {
    this.currentProduct = product;
    this.originalParent = product.parentNode as HTMLElement;

    // if (this.observer) {
    //   this.observer.unobserve(product);
    // }

    const state = Flip.getState(product);
    this.detailsThumb.appendChild(product);

    this.detailsThumb.dataset.ratio =
      this.currentProduct.dataset.type == "vertical" ? "v" : "h";
    Flip.from(state, {
      absolute: true,
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        this.movingFlag = false;
      },
    });
  }
  public unFlipProduct() {
    if (this.movingFlag) return;
    this.movingFlag = true;
    if (!this.currentProduct || !this.originalParent) return;

    this.close.classList.remove("active");
    gsap.to(this.dom, {
      x: "0vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(this.close, {
      x: "0vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    gsap.to(this.details, {
      x: "0vw",
      duration: 1.2,
      ease: "power3.inOut",
    });
    // gsap.to(this.cross, {
    //   scale: 0,
    //   duration: 0.4,
    //   ease: "power2.out"
    // })
    const finalRect = this.originalParent.getBoundingClientRect();
    const currentRect = this.currentProduct.getBoundingClientRect();
    gsap.set(this.currentProduct, {
      position: "absolute",
      top:
        currentRect.top - this.detailsThumb.getBoundingClientRect().top + "px",
      left:
        currentRect.left -
        this.detailsThumb.getBoundingClientRect().left +
        "px",
      width: currentRect.width + "px",
      height: currentRect.height + "px",
      zIndex: 10000,
    });

    gsap.to(this.currentProduct, {
      top: finalRect.top - this.detailsThumb.getBoundingClientRect().top + "px",
      left:
        finalRect.left - this.detailsThumb.getBoundingClientRect().left + "px",
      width: `calc(${
        finalRect.width *
          (this.currentProduct.dataset.type == "horizontal" ? 2 : 1) +
        "px"
      } + ${(this.currentProduct.dataset.type == "horizontal" ? this.pd().num : 0) * 2}${this.pd().unit})`,
      height: `calc(${
        finalRect.height *
          (this.currentProduct.dataset.type == "vertical" ? 2 : 1) +
        "px"
      } + ${(this.currentProduct.dataset.type == "vertical" ? this.pd().num : 0) * 2}${this.pd().unit})`,
      duration: 1.2,
      delay: 0,
      ease: "power3.inOut",
      onComplete: () => {
        if (!this.currentProduct || !this.originalParent) return;
        this.originalParent.appendChild(this.currentProduct);

        gsap.set(this.currentProduct, {
          position: "",
          top: "",
          left: "",
          width: "",
          height: "",
          zIndex: "",
        });

        this.currentProduct = null;
        this.originalParent = null;

        this.movingFlag = false;
      },
    });
  }
  public setMouseTrack() {
    const close = document.querySelector("#close") as HTMLDivElement;
    const pointerX = motionValue(0);
    const pointerY = motionValue(0);
    const x = springValue(pointerX, { stiffness: 50, duration: 0.1 });
    const y = springValue(pointerY, { stiffness: 50, duration: 0.1 });
    let rect = close.getBoundingClientRect();
    close.addEventListener("pointermove", (e) => {
      rect = close.getBoundingClientRect();
      pointerX.set(e.clientX - rect.left);
      pointerY.set(e.clientY);
    });
    styleEffect("#cross", { x, y });
  }
  setResize() {
    window.addEventListener("resize", () => {
      if (this.resizeTimer !== null) {
        clearTimeout(this.resizeTimer);
      }
      this.resizeTimer = window.setTimeout(() => {
        const tmpColumns: NodeListOf<HTMLDivElement> =
          document.querySelectorAll(".column");
        const centerColumn = tmpColumns[Math.floor(tmpColumns.length / 2)];
        const centerProduct: NodeListOf<HTMLDivElement> =
          centerColumn.querySelectorAll(".product");
        const centerRect =
          centerProduct[
            Math.floor(centerProduct.length / 2)
          ].getBoundingClientRect();
        gsap.to(this.grid_wrapper, {
          x: `+=${-1 * centerRect.left + 0.5 * window.innerWidth}`,
          y: `+=${-1 * centerRect.top + 0.5 * window.innerHeight}`,
          duration: 0,
        });

        this.draggable.update();
        this.resizeTimer = null;
      }, this.delayTime);
      this.itemsArray.forEach((el) => {
        el.column.style.left = `calc((${this.pd().num}${this.pd().unit} * 2 + ${this.base().num}${this.base().unit}) * ${el.column.dataset.x})`;
        el.products.forEach((ell) => {
          ell.style.top = `calc((${this.pd().num}${this.pd().unit} * 2 + ${this.base().num}${this.base().unit}) * ${ell.dataset.y})`;
        });
      });
    });
  }
  base() {
    if (window.matchMedia("(max-aspect-ratio: 12 / 10").matches) {
      return { num: 17, unit: "vh" };
    } else {
      return { num: 12, unit: "vw" };
    }
  }

  pd() {
    if (window.matchMedia("(max-aspect-ratio: 12 / 10").matches) {
      return { num: 0.5, unit: "vh" };
    } else {
      return { num: 0.5, unit: "vw" };
    }
  }
}
