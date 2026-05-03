/************************************************
 * @파일명 : CertiSingle.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 9. 13. 오후 12:49:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sOutcCnMlsfcSeCd = "";

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");            
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    if(voInitValue){

        // onLoad 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            
            sOutcCnMlsfcSeCd = voInitValue.outcCnMlsfcSeCd;
            util.DataMap.setValue(app, "dmSearch", "QLFC_ACQS_KND", sOutcCnMlsfcSeCd);

            app.lookup("grpSearch").redraw();

            doList();

        });
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){

    var btnSearch = e.control;

    //1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset   (app, "dmSearch");
    util.DataMap.setValue(app, "dmSearch", "QLFC_ACQS_KND", sOutcCnMlsfcSeCd);

    //2. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    //3. 이전검색 그리드 데이터셋 클리어
    util.DataSet.clear (app, "dsList");

    doList();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    
    var btnClose = e.control;
    
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){

    var btnSave = e.control;

    var rowIdx        = util.Grid.getIndex  (app, "grdList");                      // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    app.close(selectRowData);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    
    var grdList = e.control;

    var rowIdx        = util.Grid.getIndex  (app, "grdList");                      // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    app.close(selectRowData);
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }
}
