/* Guide rig copied from the confirmed flying-kitty-original-rig.html.
   Parts, node order, and fly/idle/walk tracks are unchanged.
   Author: oberorka — https://oberorka.itch.io/flying-kitty */
(function () {
const assets={"head": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFYAAAAwCAYAAACL+42wAAACJ0lEQVR4nO3bUW6DMAyAYYN6hk1a73+0TdoukT1QQ3DixI5DW4j/p41BWr6l0KIyQcdCCF2Gadxusj7wNJmH2MbqMYgBtMt/olDT/vUANo3QCHo0Jpd6Xy3AzVsqUV+FySXe71Zc9VYnB6UdBqxaW4H67qA0kYMGV7ymEPVsoLSqhxR3lqw0CCqAYB+kr9oqv2CgK4DmKtrUZq5oxha6KiqAcd+KsJXZemVUjN3H2iuZhXXUtSbclkPBSKiYep+zsJ0upgwRZ6WdsSOLq/ZdAzsyKiY2SGD9MKAvZyadsa69JbKwfkDwmBz2oCSwfhhIq5rsYP3E1R61m7k/ePpiw5ku8Gyh5TTw9VZryQXZn7/t59rJy1H5ijYlWEettxrFsxWAh3VUeVmrm2Qlj+8xU9FtPe7GsI6qiL70HwV44M7RAk8Yg4oFgAXWURVVULFwg2XqOm4lISg24TE2frPryCQh6u4DA31XQFcYGlkAyn4dJgdLNxwOt2WG0hJYMmj4+tA8pXOnPI6ub61yrRdhMoPuZuqVgZWgtCzuuvD7N3nFJwuuhGvEjNvB3j+XX0vH2OT4ik/mrMAdMTHTyQvgxMAHYAIIvldcg80NlFwqeyfggyABlPdrSGFzD5C9Fvls5AMhsbab8OJfMicwacUNe2A/ATCuCRNPXOwABmCA836gaL6ZMAYVD3Zx5K6YTQMbgWnPBu92W3cN1PSAnZFpL7utnkuKGfcPvIfHGnO99DgAAAAASUVORK5CYII=", "ear": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACMAAAA6CAYAAAA6AOAKAAABT0lEQVR4nM2ZwQ7DIAxDDdr//zI7FZWWhJACsS87gOBhu900EgSVUsQhAEkaBICU1GFR2QFy/1yqLsxXKYdR9fLT4MpwjTowGVfjjPNEMv3ketaY3B2ZAVrVGXVHK1CFcXTFO28Ms2iDT/3J1okTcgNtec/ACaTBbHnLasqLI7pr2h3JmVWEU+vs6sxdXaCeOydgRD2BejA7SmRaM9QZoHXnCbPzcR6ufdoZtczhMV0qpYTAiHFly6RTioqpe/DIzryAaAoMkMJElbfZl9KZSFV3GGCqWGAKwAMDgAumMMEgg+AL8hKdMzRigklMMMgY/Kd7UnTOMCgBPDAAOGBqZ6NhmocnGqZRJMzrlZKlgdMgAFlMv8P7qQncndkd1fAq8VRMpjvNEzBmx5+dSVj7M3Tqlnd1gc0u9O4vezF5ipy+ggCyM9dsLTLX06fd6P4BsUlfS9/LYJQAAAAASUVORK5CYII=", "tail": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFcAAAA1CAYAAAA09Hc9AAACbUlEQVR4nO3b3XKDIBAF4EOnz5DOpO//aM1M8xL2IsEigruwy4/CuUprNPC53WBMDRplWRbR7sR2Izm4MaLddQaRm0RY0Vl4J2ueUuSquA1QQ0mecy5yNdwE2FKoobDnnwNcBZcJWxPVTxHk4rgngHWjilwUlwHbC6oflgsF/KEylEBODAswx0bNsUjlnhzWT3YVq+NeDNYNaeUDq7aFC8MCjLH781er3IvDumG3CRXcgWDdkHbitjAoLMCYlwh3YFibw/llt4UJu8vOstRFxGiwQGDOWbhE1Y4Ia7OZezLuhCWzGiT13AmbFnblCu95jRjeJ79zZcDKzpLEnbCHOfQ73Dhho2H9xX8KXmBE2KQFQBT353euDJxk3Y7f4RKowISNP9FbH2x+isHeb+vDCRt6UmTRtf6Wqtg38Ci4Knd/DaMN2CxOBV85yffKYuGsFkapVkARFqAvfzewjyf7uGeMKixwXLmzYu3GzG85hnAnqvsEwXd03bawgAF7odZQFBZ44bJQ3VwAuDgsILiH9nieFrkKLPDCFR3pZMDkG5cWLPBfuWLgzpENCq0IjuK2BfHRO0Wu1gb8SD7PjcYFbnzJ3AwW2OMaKK9z/UquiN0UFghXrjqwm1DbUAZvjmoTawtFgf1w+jTzBHQDCxz3XDuKLi6HqRNwv/UFC/AuIpr8fzAzdollKPzasMAbjvmBeRcVDOJk++2jBer62vZByh0JpddNOU6SkAVuCQsEBl0Jufisv7/ad7PgCBKAgXxk9dn3AOomOppEYJvUncQavYG6IUeWiWzD2TlZp2dQN+xRCpHdhA60GcdZ8Kj8AcYtxP71s+HtAAAAAElFTkSuQmCC", "wing": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAAkCAYAAAD2IghRAAACSElEQVR4nNWXT2/UMBDF32QjPigVN1DFlUP/0naRoC0giig9wNes2gyHeLzj8Ti76Sa75knRZh3H+fnleZIQgv4eMwoqHgBA607qTI/XJ8VTRimOUgAfgi6OpU8ScDvQwZYTaAaOjYGW/sk51m2th9Oxw6eKQ//JHd9uZIBKbnfGrjdH492PQ3Q0+ZbdAQBgh/H+bLxHEZzn2+IEmHJwQf51Pg5+BU6zb8UsymR+ftwcfpfgAs8etKyHuw3hh6oKzRyfDFqQf1ysh4+J+60WiCpj21aWtde30LbivP3gVxz6fpmyvXpOO3RONicW6dh4i/edA59F5XGx2g9uzBmZJDalivP1KvfOzfjjot+kJu+z4kiUbpdpl6HFGcEB0D4qTsx/+L1R8I1ZiO7WEXjmuGTRsdCCfP2p32tDp7kX4Fgxwl2WP0C6Buh2ybVBa5EH3RHQ1kwN47xW6zVWJkZ4UErue8frBweQV5oWfY4qT0zvuq40knGqsLJYJXmXcojQ+H/AA2hNoadwtOYJMABqgbRGSnQqd59bBzpxP7RXNQkSx7UKr5akju91EsR9xgkAlp9ZoBJZQq/m76oaNbwyj1g5efUlv75uKUAXNWW8KHA2nLTluvQmYXp60M9NfCuaDjo4LZdrbHZLurj2GTT400K9xk0ETSYaQA+7MbjV+U3K9aS+UTGB24QcWO8T0t8X6fhb8VNxvLTDqtmDP3pPw9+cOxIBIDjPEyumHhoI7yp7Un63CRm1FIWTw7T7rsE3jqbwnx76p/wD9yzC5HS5ZBYAAAAASUVORK5CYII=", "body": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAjCAYAAACHIWrsAAAA1klEQVR4nOWXSw6FIAxFT8nb/zIduAmcQBTkb8HEd0cm1Hty28aPAFhrqaha4CTFQxFMg0krrKlWKul6YIFv7qCUcBRWvDcHfAIrerTMUFUpoEa6rNfrCTXTJT1fT7gUOKOdN+//aul0bfsJnDk/D7OwKOG2n9ffnuES4LWdS4CxDBM3NE4H2O/MMJFuHjAHmwYs6adpVkrmZah8nmvCAFFpaSMMeNjSHlAMFDoeACMgxwgSZqGDgBssBgKIf1EqKljKYGlcEpWtTcHgkjBqW1yo8gcMcADYajlGdtFHRwAAAABJRU5ErkJggg==", "eye": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABYAAAAWCAYAAADEtGw7AAABXElEQVR4nK2Vv07DMBCHv7PdCsoCZUEMFYxsFQjxHh0YeEAGHoMBCSF4AoSqDowVCwtKE4bLOX+ahqbkJCvOnf3dz5fYFvwA0hUAZCkNljU5AVn3OH06j7NOJaAwa5usOqYE1ayDfUgTdaryNhiZrS6K9MUKrO8CwTqkCTjfCm1LJGGYKVyRAR9glYALnaGVBMkPMhwp3Jti/z9oNB9ASynC6Mhetlf3vdwYk4MxgASrSW9WqnHnMsjhKdnXZ3MwL8fOimU8ASBbLqqBnCccn/fz4Wr2t+Lru2b/y33rNOHkYl3x5e22wtTeHtZcDheotK5QE1LjOGwbugDTWXeo2XRWgEECg73dYXXzIT773SAllh3A0kuCvAwF2Bzvj7tDdW4U6KJSn8M/nrpDdY7EGrvi2IwOQJg/6799dtMOnD9bT+JlkZ/voQa1O6u4KBevzVt+clWMcV6vtRL8F1oGT1af0r8WAAAAAElFTkSuQmCC", "eye2": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAWCAYAAADTlvzyAAAAT0lEQVR4nO2SSQ4AIAgD6f8frXeVyFLjpXODNExjNBNC/AaH3UhkW0JPlLkRCldFJfkaYMldceQ5OiW2+9WPkCkBd2hyKwG2MFLitU8IAhMHaggJV0GdFAAAAABJRU5ErkJggg==", "foot": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAPCAYAAAAYjcSfAAAAsUlEQVR4nL2UzQ2DMAxGn6PO0EMXYwNunaGZody6QQcjEizx9VARBSg/jQif5Esc+9lxZAOQRKa2Au3n4Z/A7OrSAi6FQdM8BuA2Lh0FTHPiQr/sLCUHkIAFyDclkYi2iyZJejy1qi3/HkVg250DHKAROHRbEihJs98b+tGMAfAN+PtxQ3UArzfU1RxeSqvLIQWHHm7XPMi0gT0baTE4U+YAq6vvE5+g0Ro0KAa2xAD4AJeaemQsoMeRAAAAAElFTkSuQmCC", "hand": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAPCAYAAAAGRPQsAAAAmElEQVR4nK2UwRGEIAxFXxhq8GBjduDNHrYOO6CwdUabYA/rshtAXYR/TMLjTxKQ5+qJ5PsuDinJUcLEoFPMtyZbZ2anQReuTqEWYHbpTY+pCCoAsvcswAqcxRLTCASkA6iRbwlr6kzDlq0OZn/2TKlgNT4SC8g46D27MVW1Z8BtYHirJheEd//+6KE6Yw+SwWUO2Hf5n+MFVScmd6lj2JYAAAAASUVORK5CYII=", "mouth": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAADCAYAAAB4bZQtAAAAJ0lEQVR4nGNkIB78R2IzEqOBEaoJl2JcBhJj0X+YxH8cCohxIU69AIu8BwNrJMgoAAAAAElFTkSuQmCC"};
const nodes=[{"parent": -1, "name": "kitty", "type": "CharacterBody2D", "props": {"script": {"ref": [3, 0]}}}, {"parent": 0, "name": "model", "type": "Node2D", "props": {"texture_filter": 1}}, {"parent": 1, "name": "dust", "type": "CPUParticles2D", "props": {"material": {"ref": [2, 0]}, "emitting": false, "amount": 100, "texture": {"ref": [2, 2]}, "emission_shape": 1, "emission_sphere_radius": 32.0, "spread": 180.0, "gravity": [0.0, 0.0], "initial_velocity_max": 50.0, "angle_max": 720.0, "scale_amount_max": 3.0, "scale_amount_curve": {"ref": [2, 3]}}}, {"parent": 1, "name": "tail", "type": "Sprite2D", "props": {"position": [-8.0, 8.0], "rotation": -0.5235990285873413, "texture": {"ref": [3, 1]}, "offset": [-43.0, -9.0], "flip_h": true}}, {"parent": 1, "name": "wing1", "type": "Sprite2D", "props": {"position": [-16.0, -8.0], "texture": {"ref": [3, 2]}, "offset": [-23.0, -7.0]}}, {"parent": 1, "name": "wing2", "type": "Sprite2D", "props": {"position": [8.0, -8.0], "texture": {"ref": [3, 2]}, "offset": [23.0, -7.0], "flip_h": true}}, {"parent": 1, "name": "paw4", "type": "Sprite2D", "props": {"position": [24.0, 48.0], "texture": {"ref": [3, 3]}, "flip_h": true}}, {"parent": 1, "name": "body", "type": "Sprite2D", "props": {"texture": {"ref": [3, 4]}}}, {"parent": 1, "name": "paw1", "type": "Sprite2D", "props": {"position": [-24.0, 16.0], "rotation": -1.0471999645233154, "texture": {"ref": [3, 5]}}}, {"parent": 1, "name": "paw2", "type": "Sprite2D", "props": {"position": [25.0, 16.0], "rotation": -2.094399929046631, "texture": {"ref": [3, 5]}}}, {"parent": 1, "name": "paw3", "type": "Sprite2D", "props": {"position": [-24.0, 48.0], "texture": {"ref": [3, 3]}}}, {"parent": 1, "name": "head", "type": "Sprite2D", "props": {"position": [0.0, -40.0], "texture": {"ref": [3, 6]}}}, {"parent": 11, "name": "ear1", "type": "Sprite2D", "props": {"position": [-20.0, -8.0], "texture": {"ref": [3, 7]}, "offset": [0.0, -12.0]}}, {"parent": 11, "name": "ear2", "type": "Sprite2D", "props": {"position": [20.0, -8.0], "texture": {"ref": [3, 7]}, "offset": [0.0, -12.0], "flip_h": true}}, {"parent": 11, "name": "face", "type": "Node2D", "props": {}}, {"parent": 14, "name": "eye1", "type": "AnimatedSprite2D", "props": {"position": [-18.0, 2.0], "sprite_frames": {"ref": [2, 4]}}}, {"parent": 14, "name": "eye2", "type": "AnimatedSprite2D", "props": {"position": [18.0, 2.0], "sprite_frames": {"ref": [2, 4]}}}, {"parent": 14, "name": "mouth", "type": "Sprite2D", "props": {"position": [0.0, 16.0], "texture": {"ref": [3, 10]}}}];
const animations={"RESET": {"length": 0.0010000000474974513, "tracks": [{"path": "model/body:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[0.0, 0.0]], "update": 0}, {"path": "model/body:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/head:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[0.0, -40.0]], "update": 0}, {"path": "model/paw1:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[-24.0, 16.0]], "update": 0}, {"path": "model/paw1:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [-1.0472], "update": 0}, {"path": "model/paw3:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[-24.0, 48.0]], "update": 0}, {"path": "model/paw3:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/paw2:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[25.0, 16.0]], "update": 0}, {"path": "model/paw2:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [-2.0944], "update": 0}, {"path": "model/paw4:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[24.0, 48.0]], "update": 0}, {"path": "model/paw4:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/tail:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[-8.0, 8.0]], "update": 0}, {"path": "model/tail:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [-0.523599], "update": 0}, {"path": "model/wing1:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[-16.0, -8.0]], "update": 0}, {"path": "model/wing1:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/wing2:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[8.0, -8.0]], "update": 0}, {"path": "model/wing2:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/paw3:flip_h", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [false], "update": 1}]}, "fly": {"length": 0.800000011920929, "tracks": [{"path": "model/body:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[0.0, 0.0]], "update": 0}, {"path": "model/body:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/head:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[0.0, -40.0]], "update": 0}, {"path": "model/paw1:position", "interp": 2, "times": [0.0, 0.4000000059604645], "transitions": [1.0, 1.0], "values": [[-8.0, 16.0], [-8.0, 17.0]], "update": 0}, {"path": "model/paw1:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [-1.5708], "update": 0}, {"path": "model/paw3:position", "interp": 2, "times": [0.10000000149011612, 0.5], "transitions": [1.0, 1.0], "values": [[-8.0, 64.0], [-8.0, 63.0]], "update": 0}, {"path": "model/paw3:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [-1.39626], "update": 0}, {"path": "model/paw2:position", "interp": 2, "times": [0.0, 0.4000000059604645], "transitions": [1.0, 1.0], "values": [[8.0, 16.0], [8.0, 17.0]], "update": 0}, {"path": "model/paw2:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [-1.5708], "update": 0}, {"path": "model/paw4:position", "interp": 2, "times": [0.10000000149011612, 0.5], "transitions": [1.0, 1.0], "values": [[8.0, 56.0], [8.0, 57.0]], "update": 0}, {"path": "model/paw4:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [1.39626], "update": 0}, {"path": "model/tail:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[-4.0, 12.0]], "update": 0}, {"path": "model/tail:rotation", "interp": 2, "times": [0.0, 0.4000000059604645], "transitions": [1.0, 1.0], "values": [-1.39626, -1.48353], "update": 0}, {"path": "model/wing1:position", "interp": 1, "times": [0.0, 0.20000000298023224, 0.4000000059604645], "transitions": [1.0, 1.0, 1.0], "values": [[-12.0, -8.0], [-12.0, 0.0], [-12.0, -8.0]], "update": 0}, {"path": "model/wing1:rotation", "interp": 2, "times": [0.0, 0.20000000298023224, 0.4000000059604645, 0.6000000238418579], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [0.261799, -1.0472, 0.261799, -1.0472], "update": 0}, {"path": "model/wing2:position", "interp": 1, "times": [0.0, 0.20000000298023224, 0.4000000059604645], "transitions": [1.0, 1.0, 1.0], "values": [[12.0, -8.0], [12.0, 0.0], [12.0, -8.0]], "update": 0}, {"path": "model/wing2:rotation", "interp": 2, "times": [0.0, 0.20000000298023224, 0.4000000059604645, 0.6000000238418579], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [-0.261799, 1.0472, -0.261799, 1.0472], "update": 0}, {"path": "model/paw3:flip_h", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [false], "update": 1}]}, "idle": {"length": 2.0, "tracks": [{"path": "model/body:position", "interp": 2, "times": [0.0, 1.0], "transitions": [1.0, 1.0], "values": [[0.0, 0.0], [0.0, 1.0]], "update": 0}, {"path": "model/body:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/head:position", "interp": 2, "times": [0.5, 1.5], "transitions": [1.0, 1.0], "values": [[0.0, -40.0], [0.0, -39.0]], "update": 0}, {"path": "model/paw1:position", "interp": 2, "times": [0.800000011920929, 1.7999999523162842], "transitions": [1.0, 1.0], "values": [[-25.0, 16.0], [-24.0, 17.0]], "update": 0}, {"path": "model/paw1:rotation", "interp": 2, "times": [0.800000011920929, 1.7999999523162842], "transitions": [1.0, 1.0], "values": [-1.0472, -1.13446], "update": 0}, {"path": "model/paw3:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[-24.0, 48.0]], "update": 0}, {"path": "model/paw3:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/paw2:position", "interp": 2, "times": [0.800000011920929, 1.7999999523162842], "transitions": [1.0, 1.0], "values": [[25.0, 16.0], [24.0, 17.0]], "update": 0}, {"path": "model/paw2:rotation", "interp": 2, "times": [0.800000011920929, 1.7999999523162842], "transitions": [1.0, 1.0], "values": [-2.0944, -2.00713], "update": 0}, {"path": "model/paw4:position", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [[24.0, 48.0]], "update": 0}, {"path": "model/paw4:rotation", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [0.0], "update": 0}, {"path": "model/tail:position", "interp": 2, "times": [0.0, 1.0], "transitions": [1.0, 1.0], "values": [[-8.0, 8.0], [-8.0, 9.0]], "update": 0}, {"path": "model/tail:rotation", "interp": 2, "times": [0.6000000238418579, 1.600000023841858], "transitions": [1.0, 1.0], "values": [-0.523599, -0.558505], "update": 0}, {"path": "model/wing1:position", "interp": 2, "times": [0.0, 1.0], "transitions": [1.0, 1.0], "values": [[-16.0, -8.0], [-16.0, -7.0]], "update": 0}, {"path": "model/wing1:rotation", "interp": 2, "times": [0.5, 1.5], "transitions": [1.0, 1.0], "values": [0.0, -0.0872665], "update": 0}, {"path": "model/wing2:position", "interp": 2, "times": [0.0, 1.0], "transitions": [1.0, 1.0], "values": [[8.0, -8.0], [8.0, -7.0]], "update": 0}, {"path": "model/wing2:rotation", "interp": 2, "times": [0.5, 1.5], "transitions": [1.0, 1.0], "values": [0.0, 0.0872665], "update": 0}, {"path": "model/paw3:flip_h", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [false], "update": 1}]}, "walk": {"length": 1, "tracks": [{"path": "model/body:position", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[0.0, 0.0], [0.0, 1.0], [0.0, 0.0], [0.0, 1.0]], "update": 0}, {"path": "model/body:rotation", "interp": 1, "times": [0.0, 0.5], "transitions": [1.0, 1.0], "values": [0.0, 0.0], "update": 0}, {"path": "model/head:position", "interp": 2, "times": [0.10000000149011612, 0.4000000059604645, 0.6000000238418579, 0.8999999761581421], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[0.0, -40.0], [0.0, -39.0], [0.0, -40.0], [0.0, -39.0]], "update": 0}, {"path": "model/paw1:position", "interp": 2, "times": [0.10000000149011612, 0.4000000059604645, 0.6000000238418579, 0.8999999761581421], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[-30.0, 12.0], [-28.0, 17.0], [-30.0, 12.0], [-28.0, 17.0]], "update": 0}, {"path": "model/paw1:rotation", "interp": 2, "times": [0.10000000149011612, 0.4000000059604645, 0.6000000238418579, 0.8999999761581421], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [-0.785398, -1.0472, -0.785398, -1.0472], "update": 0}, {"path": "model/paw3:position", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[-24.0, 32.0], [-8.0, 32.0], [16.0, 32.0], [-4.0, 48.0]], "update": 0}, {"path": "model/paw3:rotation", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [0.785398, 1.0472, -0.523599, 0.0], "update": 0}, {"path": "model/paw2:position", "interp": 2, "times": [0.10000000149011612, 0.4000000059604645, 0.6000000238418579, 0.8999999761581421], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[30.0, 12.0], [28.0, 17.0], [30.0, 12.0], [28.0, 17.0]], "update": 0}, {"path": "model/paw2:rotation", "interp": 2, "times": [0.10000000149011612, 0.4000000059604645, 0.6000000238418579, 0.8999999761581421], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [-2.35619, -2.0944, -2.35619, -2.0944], "update": 0}, {"path": "model/paw4:position", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[24.0, 32.0], [4.0, 48.0], [-16.0, 32.0], [8.0, 32.0]], "update": 0}, {"path": "model/paw4:rotation", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [-0.523599, 0.0, 0.785398, 1.0472], "update": 0}, {"path": "model/tail:position", "interp": 2, "times": [0.20000000298023224, 0.5, 0.699999988079071, 1.0], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[-8.0, 8.0], [-8.0, 9.0], [-8.0, 8.0], [-8.0, 9.0]], "update": 0}, {"path": "model/tail:rotation", "interp": 2, "times": [0.20000000298023224, 0.5, 0.699999988079071, 1.0], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [-0.261799, -0.349066, -0.261799, -0.349066], "update": 0}, {"path": "model/wing1:position", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[-16.0, -8.0], [-16.0, -7.0], [-16.0, -8.0], [-16.0, -7.0]], "update": 0}, {"path": "model/wing1:rotation", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [0.0, -0.0872665, 0.0, -0.0872665], "update": 0}, {"path": "model/wing2:position", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [[8.0, -8.0], [8.0, -7.0], [8.0, -8.0], [8.0, -7.0]], "update": 0}, {"path": "model/wing2:rotation", "interp": 2, "times": [0.0, 0.30000001192092896, 0.5, 0.800000011920929], "transitions": [1.0, 1.0, 1.0, 1.0], "values": [0.0, 0.0872665, 0.0, 0.0872665], "update": 0}, {"path": "model/paw3:flip_h", "interp": 1, "times": [0.0], "transitions": [1.0], "values": [true], "update": 1}]}};
const imgs = {};
const tex = {1:'tail',2:'wing',3:'foot',4:'body',5:'hand',6:'head',7:'ear',8:'eye',9:'eye2',10:'mouth'};
const mod = (x, n) => ((x % n) + n) % n;
let sheetCtx = null;
function sample(track,t,len){const ts=track.times,vs=track.values,n=ts.length;if(n===1||typeof vs[0]==='boolean')return vs[0];let i=ts.findLastIndex(x=>x<=t);if(i<0)i=n-1;let j=(i+1)%n;let a=ts[i],b=ts[j]+(j===0?len:0);if(t<a)t+=len;let f=b>a?Math.max(0,Math.min(1,(t-a)/(b-a))):0;let interp=(p0,p1,p2,p3)=>track.interp===2?0.5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f):p1+(p2-p1)*f;let p=vs[(i+n-1)%n],q=vs[i],r=vs[j],s=vs[(j+1)%n];return Array.isArray(q)?q.map((_,k)=>interp(p[k],q[k],r[k],s[k])):interp(p,q,r,s)}
function rig(anim,t,rot,closed,face){let a=animations[anim];t=mod(t,a.length);let props=nodes.map(n=>({...n.props}));for(const tr of a.tracks){let [path,key]=tr.path.split(':');let idx=nodes.findIndex(n=>n.name===path.split('/').at(-1));if(idx>=0)props[idx][key]=sample(tr,t,a.length)}
props[1].rotation=rot;props[7].scale=[1+Math.sin(t*Math.PI)*.1,1];props[11].rotation=-rot*.75;props[4].scale=[1+rot*.5,1];props[5].scale=[1-rot*.5,1];props[14].scale=[-1,1];props[14].position=face;
function draw(i){let n=nodes[i],p=props[i];sheetCtx.save();let [x,y]=p.position||[0,0];sheetCtx.translate(x,y);sheetCtx.rotate(p.rotation||0);sheetCtx.scale(...(p.scale||[1,1]));let image=p.texture?imgs[tex[p.texture.ref[1]]]:null;if(i===15||i===16)image=imgs[closed?'eye2':'eye'];if(image){let [ox,oy]=p.offset||[0,0];let flip=p.flip_h||(i===16&&closed);sheetCtx.save();sheetCtx.translate(ox,oy);sheetCtx.scale(flip?-1:1,1);sheetCtx.drawImage(image,-image.width/2,-image.height/2);sheetCtx.restore()}for(let k=0;k<nodes.length;k++)if(nodes[k].parent===i&&k!==2)draw(k);sheetCtx.restore()}draw(1)}

  const zoom = 2;
  function createGuide(canvas) {
    const ctx = canvas.getContext('2d');
    let action = 'hover';
    let start = performance.now();
    let phase = 0;
    let last = 0;
    let blinkAt = 5;
    let clock = 0;
    let homeX = 0;
    let moveFrom = 0;
    let moveToX = 0;
    let moveStart = 0;
    let moveDur = 0;
    let pinned = false;
    let gone = false;
    let onGone = null;
    let hopBack = 0;
    let parkX = function () { return 180; };
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (!pinned && !moveDur) homeX = parkX();
    }
    function play(name) {
      if (action === name && name !== 'happyHop' && name !== 'flyAway') return;
      action = name;
      start = performance.now();
      if (name === 'flyAway') gone = false;
      if (name === 'happyHop') hopBack = performance.now() + 1000;
      else hopBack = 0;
    }
    function place(x) {
      homeX = x;
      moveDur = 0;
      pinned = true;
    }
    function moveTo(x, pin) {
      moveFrom = homeX;
      moveToX = x;
      homeX = x;
      moveStart = performance.now();
      moveDur = 900;
      pinned = pin !== false;
      play('fly');
    }
    function frame(now) {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      clock += dt;
      let closed = clock >= blinkAt && clock < blinkAt + 0.1;
      if (clock >= blinkAt + 0.1) blinkAt = clock + 2 + Math.random() * 8;
      if (hopBack && now >= hopBack && action === 'happyHop') {
        hopBack = 0;
        action = 'hover';
        start = now;
      }
      const hy = canvas.height - 320;
      let x = homeX;
      if (moveDur) {
        const u = Math.min(1, (now - moveStart) / moveDur);
        const e = 1 - Math.pow(1 - u, 3);
        x = moveFrom + (moveToX - moveFrom) * e;
        if (u >= 1) {
          moveDur = 0;
          if (action === 'fly') action = 'hover';
        }
      }
      let y = hy;
      let rot = 0;
      let v = 0;
      let anim = 'fly';
      let show = true;
      if (action === 'hover' || action === 'blink' || action === 'headTilt') y += Math.sin(t * 2) * 9;
      if (action === 'flyIn') {
        const u = Math.min(1, t / 1.6);
        const e = 1 - Math.pow(1 - u, 3);
        x = homeX - 420 * (1 - e);
        y = hy - 225 * (1 - e);
        v = 500 * Math.pow(1 - u, 2);
        rot = 0.22 * (1 - u);
        if (u >= 1) action = 'hover';
      }
      if (action === 'flyAway') {
        const u = Math.min(1, t / 1.6);
        x = homeX - 450 * u * u;
        y = hy - 270 * u * u;
        v = 400 * u;
        rot = -0.22 * u;
        show = u < 1;
        if (u >= 1 && !gone) {
          gone = true;
          if (onGone) onGone();
        }
      }
      if (action === 'blink') closed = closed || (t % 2.5 > 0.8 && t % 2.5 < 0.9);
      if (action === 'headTilt') rot = 0.28 * Math.sin(t * 2.2);
      if (action === 'happyHop') {
        anim = 'idle';
        const h = Math.max(0, Math.sin(t * 3.5));
        y += 35 - 35 * h;
        if (h > 0.05) anim = 'fly';
      }
      phase += dt * (1.2 + v * 0.002);
      sheetCtx = ctx;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      if (show) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(zoom, zoom);
        rig(anim, phase, rot, closed, [0, 0]);
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    return {
      play: play,
      place: place,
      moveTo: moveTo,
      home: function () { return homeX; },
      anchor: function () { return { x: homeX, y: canvas.height - 320 }; },
      setPark: function (fn) { parkX = fn; resize(); },
      relocate: function (x) { if (!pinned && !moveDur) homeX = x; },
      whenGone: function (fn) { onGone = fn; },
      start: function () {
        resize();
        requestAnimationFrame(frame);
      }
    };
  }
  window.createGuide = createGuide;
  window.guideAssetsReady = function () {
    return Promise.all(Object.entries(assets).map(function (pair) {
      return new Promise(function (resolve, reject) {
        const im = new Image();
        im.onload = resolve;
        im.onerror = reject;
        im.src = pair[1];
        imgs[pair[0]] = im;
      });
    }));
  };
})();
