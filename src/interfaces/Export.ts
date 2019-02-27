import Data from './Data'

export default interface Export {
	exportData: (data: Data) => string
}
