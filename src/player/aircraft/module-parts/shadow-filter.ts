import { Container, Graphics } from "pixi.js";
import { DropShadowFilter } from "pixi-filters";

export class ShadowFilter extends Container {
  private constructionBorder = new Graphics();

  private basicShadowFilter = new DropShadowFilter({
    color: "#000000",
    alpha: 0.5,
    offset: { x: 0, y: 0 },
  });

  private selectShadowFilter = new DropShadowFilter({
    color: "#00ff00",
    alpha: 0.8,
    offset: { x: 0, y: 0 },
  });

  private static constructionBorderParams = {
    mainColor: "#12dbff",
    mainAlpha: 0.15,
    strokewidth: 2,
    strokeColor: "#0dc0e0",
    strokeAlpha: 0.25,
  };

  private constructionShadowFilter = new DropShadowFilter({
    color: "#12dbff",
    alpha: 0.8,
    offset: { x: 0, y: 0 },
  });

  constructor(
    minRoadLength: number,
    maxRoadLength: number,
    boundsRadius: number,
  ) {
    super();

    this.constructionBorder
      .circle(0, 0, maxRoadLength + boundsRadius)
      .fill({
        color: ShadowFilter.constructionBorderParams.mainColor,
        alpha: ShadowFilter.constructionBorderParams.mainAlpha,
      })
      .circle(0, 0, minRoadLength - boundsRadius)
      .cut();

    this.constructionBorder
      .circle(0, 0, maxRoadLength + boundsRadius)
      .circle(0, 0, minRoadLength - boundsRadius)
      .stroke({
        width: ShadowFilter.constructionBorderParams.strokewidth,
        color: ShadowFilter.constructionBorderParams.strokeColor,
        alpha: ShadowFilter.constructionBorderParams.strokeAlpha,
      });

    this.constructionBorder.eventMode = "none";

    this.hideConstructionBorder();

    this.addChild(this.constructionBorder);
  }

  public createSelectShadow(source: Container) {
    source.filters = [this.basicShadowFilter, this.selectShadowFilter];
  }

  public removeSelectShadow(source: Container) {
    source.filters = [this.basicShadowFilter];
  }

  public addBasicShadowFilter(source: Container) {
    source.filters = [this.basicShadowFilter];
  }

  public showConstructionBorder() {
    this.constructionBorder.visible = true;
  }

  public hideConstructionBorder() {
    this.constructionBorder.visible = false;
  }

  public createConstructionShadow(source: Container) {
    source.filters = [this.basicShadowFilter, this.constructionShadowFilter];
  }

  public removeConstructionShadow(source: Container) {
    source.filters = [this.basicShadowFilter];
  }

  public removeAllShadows(source: Container) {
    source.filters = [];
    this.constructionBorder.visible = false;
  }
}
