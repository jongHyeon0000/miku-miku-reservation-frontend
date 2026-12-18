import { useState, type MouseEvent } from 'react';
import { ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { MutedIconButton } from '@/app/common/style/CommonButton.style';

interface PostCommentMenuProps {
  /** 내 댓글인지. 아니면(관리자가 남의 댓글을 볼 때) 수정 없이 "관리자 삭제"만 있다 */
  mine: boolean;

  /** "수정"을 눌렀을 때 (내 댓글만) */
  onEdit: () => void;

  /** "삭제"를 눌렀을 때 (확인창은 부른 쪽이 띄운다) */
  onDelete: () => void;
}

/**
 * 댓글의 ⋮ 버튼과 메뉴. 내 댓글이면 수정, 삭제이고, 관리자가 남의 댓글을 보면 "관리자 삭제"만 있다. 메뉴 항목을 누르면 메뉴를 닫고 해당 동작을 부른다.
 */
const PostCommentMenu = ({ mine, onEdit, onDelete }: PostCommentMenuProps) => {
  const deleteLabel = mine ? '삭제' : '관리자 삭제';
  const DeleteIcon = mine ? DeleteOutlinedIcon : AdminPanelSettingsOutlinedIcon;

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleOpen = (e: MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleEdit = () => {
    handleClose();
    onEdit();
  };

  const handleDelete = () => {
    handleClose();
    onDelete();
  };

  return (
    <>
      <MutedIconButton size="small" aria-label="댓글 메뉴" onClick={handleOpen}>
        <MoreVertIcon fontSize="inherit" />
      </MutedIconButton>
      <Menu anchorEl={anchorEl} open={anchorEl !== null} onClose={handleClose}>
        {mine && (
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <EditOutlinedIcon fontSize="small" />
            </ListItemIcon>
            수정
          </MenuItem>
        )}
        <MenuItem onClick={handleDelete}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <Typography component="span" color="error">
            {deleteLabel}
          </Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default PostCommentMenu;
