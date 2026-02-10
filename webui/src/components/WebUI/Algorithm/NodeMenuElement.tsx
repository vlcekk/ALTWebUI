import Position from "interfaces/Position"



interface Props {
    position: Position
}

export const NodeMenuElement = (props: Props) => {
    const { position } = props
    return (
        <g>
        <rect
        	width="250"
			height="250"
            x={position.x}
            y={position.y}
			fill="white"
			stroke="black"
			strokeWidth="2">
        </rect>
        </g>
    )

}