/************************************************
 * @파일명 : ${filename}
 * @프로그램명 :  
 * @작성자 : ${user}
 * @작성일자: ${date} ${time}
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {Boolean} pbReSearchYn 재조회 여부
 */
function selectMdiItem(pnItemId, pbReSearchYn) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdBoardListCellClick(e){
    var grdBoardList = e.control;
    selectMdiItem(2);
}
