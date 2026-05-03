/************************************************
 * @파일명 : DocRcvrUsrList.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 5. 20. 오후 2:53:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    var voInitValue = app.getHostProperty("initValue");
    var dsList = app.lookup("dsList");
    var dmParam = app.lookup("dmParam");
    
    console.log(voInitValue);
    if (voInitValue["rowData"]) {
        
        dmParam.setValue("INO_DOC_ESNTAL_NO", voInitValue["rowData"]["INO_DOC_ESNTAL_NO"]);
        
        // console.log(voInitValue["rowData"]["INO_DOC_ESNTAL_NO"]);
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        //util.Control.redraw(app, "");
        app.lookup("dmPage").setValue("pageNo", 1);
        
        util.Submit.send(app, "subList", function(pbSuccess) {
            if (pbSuccess) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        });
    }
    console.log("id값이야~~~", dmParam.getValue("INO_DOC_ESNTAL_NO"));
}

/*
 * "닫기" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e) {
    var btnAdd = e.control;
    app.close();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    if (e.cellIndex == 3) {
        var voRowData = {
            rowData: util.Grid.getDataRow(app, "grdList").getRowData()
        };
        console.log(voRowData["rowData"]);
        util.Dialog.open(app, "app/itgcms/wrksupt/docsr/DocRcvrUsrList", "열람자 현황", 940, 760, function(e) {
            var dialog = e.control;
            var returnVal = dialog.returnValue;
            
            console.log('done');
        }, voRowData, {});
    }
}