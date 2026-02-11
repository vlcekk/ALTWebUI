import Position from "interfaces/Position"
import { useState } from "react"


interface Props {
    position: Position,
    name: string,
    onClick: (e: React.MouseEvent<SVGCircleElement>) => void
}

//TODO check onaftersetupmiddleware' option is deprecated
//TODO fix load from JSON error

export const NodeMenuElement = (props: Props) => {
    const { position, name, onClick } = props
    const [hovered, setHovered] = useState(false)
    return (
        <g onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{ cursor: 'pointer' }}>
        <rect
        	width="150"
			height="40"
            x={position.x}
            y={position.y}
			fill={hovered ? "lightgray" : "white"}
			stroke="black"
			strokeWidth="2"
            />

        <text 
            textAnchor="middle" 
            alignmentBaseline="middle" 
            transform={`translate(${position.x + 75},${position.y + 20})`}>
            {name}
        </text>
        </g>
    )

}