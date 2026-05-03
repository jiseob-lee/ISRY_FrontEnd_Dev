/************************************************
 * @파일명 : SrvcResrceClPop.js
 * @프로그램명 :  
 * @작성자 : Kwon.Min.Seo
 * @작성일자: 2022. 5. 12. 오전 9:19:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

//=================================================================================
// [Function]
//=================================================================================     
/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}
/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
//                rowCntCheck(); // 검색 후 그리드 목록 1개 일시 검색된 row 호출 페이지로 return 후 창 닫기
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 *  검색 데이터 조회 후 리턴행 1개일시 해당 1개 로우데이터값 호출화면으로 return 후 팝업창 닫기
 */
function rowCntCheck(){
    
    var rowCnt          = util.Grid.getRowCount(app, "srvcResrceList");                     // 그리드의 로우 갯수 반환 
    var rowIdx          = util.Grid.getIndex(app,    "srvcResrceList");                        // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData   = util.Grid.getDataRow(app,  "srvcResrceList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
        
    // 그리도 검색 후 선택된 데이터 1개일시 해당로우 데이터값 호출화면으로 return    
    if(rowCnt == 1) {
        
        //console.log("rowCnt [ " + rowCnt + " ] ");
        app.close(selectRowData);
    
    // 검색 데이터가 없을시 안내 Alert     
    } else if (rowCnt == 0) {
        
        util.Msg.alert(app, "검색된 데이터가 없습니다.", null, null, "서비스 목록", null);
    }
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
    
    var voDsMap = app.lookup("dmSearch");
    
    if(voInitValue){
                         
        voDsMap.setValue("SRVC_RESRCE_LCLAS_SE_CD", voInitValue["SRVC_RESRCE_LCLAS_SE_CD"]); // 자원제공서비스대분류구분코드
        voDsMap.setValue("SRVC_RESRCE_MLSFC_SE_CD", voInitValue["SRVC_RESRCE_MLSFC_SE_CD"]); // 자원제공서비스중분류구분코드
        voDsMap.setValue("SRVC_RESRCE_SCLAS_SE_CD", voInitValue["SRVC_RESRCE_SCLAS_SE_CD"]); // 자원제공서비스소분류구분코드
        voDsMap.setValue("SRVC_RESRCE_DTL_SE_CD",   voInitValue["SRVC_RESRCE_DTL_SE_CD"]);   // 자원제공서비스상세구분코드

        util.Control.redraw(app, "grpSearch");   // grp2
    }
    
    voDsMap.setValue("UNT_TASKWK_SE_CD",   untTaskwk);   // 단위업무구분코드

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if(pbSuccess) {

            // 화면 목록 호출
            doList();        
        }
    });
}

///*
// * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtnSaveClick(e){
//    var btnSave = e.control;
//    
//    var vnRowIdx = util.Grid.getIndex(app, "srvcResrceList");   
//    var voRowData = util.Grid.getDataRow(app, "srvcResrceList", vnRowIdx).getRowData();
//   
//    app.close(voRowData);
//}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){

    app.close();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){

    var btnReset = e.control;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDSvcLv1SelectionChange2(e){

    var cmbDSvcLv1 = e.control;
    
    var vaNewSelt = e.newSelection;
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbDSvcLv2 = app.lookup("cmb_SRVC_RESRCE_MLSFC_SE_CD");
    var vcCmbDSvcLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");
    
    //console.log("vsNewVal = " + vsNewVal);
    
    /*
     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
     * 
     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
     * 
     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
     * propertie창의 filterExp 속성값으로도 적용가능합니다.
     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
     */
    vcCmbDSvcLv2.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "')");
    
    if (vcCmbDSvcLv2.getItems().length-1 > 0) {
        vcCmbDSvcLv2.enabled = true;
    } else {
        vcCmbDSvcLv2.enabled = false;
    }

    vcCmbDSvcLv3.enabled = false;
    vcCmbDSvcLv4.enabled = false;
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbDSvcLv2.putValue("");
    vcCmbDSvcLv3.putValue("");
    vcCmbDSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDSvcLv2SelectionChange2(e){

    var cmbDSvcLv2 = e.control;
    
    var vaNewSelt = e.newSelection;
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbDSvcLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");

    vcCmbDSvcLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "')");

    if (vcCmbDSvcLv3.getItems().length - 1 > 0) {
        vcCmbDSvcLv3.enabled = true;
    } else {
        vcCmbDSvcLv3.enabled = false;
    } 

    vcCmbDSvcLv3.putValue("");
    vcCmbDSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDSvcLv3SelectionChange2(e){

    var cmbDSvcLv3 = e.control;

    var vaNewSelt = e.newSelection;
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");

    vcCmbDSvcLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "')");

    if (vcCmbDSvcLv4.getItems().length - 1 > 0) {
        vcCmbDSvcLv4.enabled = true;
    } else {
        vcCmbDSvcLv4.enabled = false;
    }

    vcCmbDSvcLv4.putValue("");
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){

    var btn1 = e.control;
    
    var rowIdx = util.Grid.getIndex(app, "srvcResrceList");                               // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "srvcResrceList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
    
    //console.log(selectRowData);
    app.close(selectRowData);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onSrvcResrceListRowDblclick(e){

    var srvcResrceList = e.control;
    
    var rowIdx = util.Grid.getIndex(app, "srvcResrceList");                               // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "srvcResrceList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환
    
    //console.log(selectRowData);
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

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    
    var comBtnSearch1 = e.control;

    util.DataMap.reset(app, "dmSearch");

    var vcCmbDSvcLv2 = app.lookup("cmb_SRVC_RESRCE_MLSFC_SE_CD");
    var vcCmbDSvcLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");

    vcCmbDSvcLv2.setFilter("value == ''");
    vcCmbDSvcLv3.setFilter("value == ''");
    vcCmbDSvcLv4.setFilter("value == ''");

    vcCmbDSvcLv2.enabled = false;    
    vcCmbDSvcLv3.enabled = false;    
    vcCmbDSvcLv4.enabled = false;    

    util.Control.redraw(app, "grpSearch");    
}
