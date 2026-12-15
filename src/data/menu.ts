import friesImg from "../../images/menu/fries.jpg";
import chicken3Img from "../../images/menu/chicken-3.jpg";
import chicken5Img from "../../images/menu/chicken-5.jpg";
import sausageImg from "../../images/menu/sausage-kebab.jpg";
import samosaImg from "../../images/menu/samosa-3.jpg";
import springRollImg from "../../images/menu/springroll-3.jpg";
import fries2ChickenImg from "../../images/menu/fries-2-chicken.jpg";
import fries3ChickenDrinkImg from "../../images/menu/fries-3-chicken-drink.jpg";
import samosaChickenDrinkImg from "../../images/menu/samosa-chicken-drink.jpg";
import springrollChickenDrinkImg from "../../images/menu/springroll-chicken-drink.jpg";
import samosa3ChickenDrinkImg from "../../images/menu/samosa-3-chicken-drink.jpg";
import springroll3ChickenDrinkImg from "../../images/menu/springroll-3-chicken-drink.jpg";
import juiceTrioImg from "../../images/menu/drink-juice.jpg";
import juiceYellowImg from "../../images/menu/juices/sip-bite-pineapple.jpg";
import juiceOrangeImg from "../../images/menu/juices/sip-bite-orange.jpg";
import juiceBerryImg from "../../images/menu/juices/sip-bite-berry.jpg";
import soboloImg from "../../images/menu/sobolo.jpg";

/** Sip & Bite bottle photos (yellow / orange / berry), same as combo drink shots */
export { juiceTrioImg };

const drinkOptions = [
  "Pineapple Apple",
  "Pineapple Beetroot",
  "Pineapple Passion",
  "Just Pineapple",
  "Pineapple Watermelon",
  "Pineapple Orange Cinnamon",
  "Sobolo",
];

export const menuData = {
  drinks: [
    { id: "j1", name: "Pineapple Apple", price: 10, description: "200 ml", image: juiceYellowImg },
    { id: "j2", name: "Pineapple Beetroot", price: 10, description: "200 ml", image: juiceBerryImg },
    { id: "j3", name: "Pineapple Passion", price: 10, description: "200 ml", image: juiceOrangeImg },
    { id: "j4", name: "Just Pineapple", price: 10, description: "200 ml", image: juiceYellowImg },
    { id: "j5", name: "Pineapple Watermelon", price: 10, description: "200 ml", image: juiceOrangeImg },
    { id: "j6", name: "Pineapple Orange Cinnamon", price: 10, description: "200 ml", image: juiceOrangeImg },
    { id: "j7", name: "Sobolo", price: 25, description: "350 ml · hibiscus", image: soboloImg },
  ],
  kebab: [
    { id: "r3", name: "Sausage Kebab", price: 10, description: "Grilled sausage on a stick, served in the cup", image: sausageImg },
  ],
  fries: [
    { id: "r4", name: "Fries", price: 40, description: "Golden crispy potato fries", image: friesImg },
  ],
  chicken: [
    { id: "r5", name: "Chicken, 3 pieces", price: 50, description: "Three pieces of crispy fried chicken", image: chicken3Img },
    { id: "r6", name: "Chicken, 5 pieces", price: 80, description: "Five pieces of crispy fried chicken", image: chicken5Img },
  ],
  snacks: [
    { id: "s1", name: "Samosa, 4 pieces", price: 25, description: "Four samosas", image: samosaImg },
    { id: "s2", name: "Spring rolls, 4 pieces", price: 25, description: "Four spring rolls", image: springRollImg },
  ],
  packages: [
    { id: "p1", name: "Fries + 2 chicken pieces", price: 50, description: "Fries with two pieces of chicken", image: fries2ChickenImg, tag: "Combo" },
    { id: "p2", name: "Fries, 3 chicken & drink", price: 80, description: "Fries, three chicken pieces, and a drink", image: fries3ChickenDrinkImg, tag: "Combo", options: drinkOptions },
    { id: "p3", name: "Samosas, 2 chicken & drink", price: 50, description: "Three samosas, two pieces of chicken, and a drink", image: samosaChickenDrinkImg, tag: "Combo", options: drinkOptions },
    { id: "p4", name: "Spring rolls, 2 chicken & drink", price: 50, description: "Three spring rolls, two pieces of chicken, and a drink", image: springrollChickenDrinkImg, tag: "Combo", options: drinkOptions },
    { id: "p5", name: "Fries, samosas, 3 chicken & drink", price: 100, description: "Fries, samosas, three chicken pieces, and a drink", image: samosa3ChickenDrinkImg, tag: "Combo", options: drinkOptions },
    { id: "p6", name: "Fries, spring rolls, 3 chicken & drink", price: 100, description: "Fries, spring rolls, three chicken pieces, and a drink", image: springroll3ChickenDrinkImg, tag: "Combo", options: drinkOptions },
  ],
};
