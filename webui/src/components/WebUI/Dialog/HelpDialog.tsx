import React from 'react';
import { Dialog, DialogContent, DialogTitle} from "@material-ui/core";
import { IconButton } from "@material-ui/core";
import { Button } from "@material-ui/core";


export const HelpDialog = () => {

const [open, setOpen] = React.useState(true);

  const handleClose = () => {
    setOpen(false);
  };

    return (
        <>
        <Dialog open={open} aria-labelledby="help-dialog-title">
        <DialogTitle id="help-dialog-title">Help</DialogTitle>
        <DialogContent>
        <p data-testid="placeholder">Vítejte v ALT...</p>
        </DialogContent>
        <Button onClick={handleClose} color="primary">
			Close
		</Button>
       </Dialog>
       </>
    );
}