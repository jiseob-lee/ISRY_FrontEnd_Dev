/************************************************
 * @파일명 : AddressSingle.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 5. 18. 오후 2:58:47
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
                    
        }
    });
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    if (
        (dmSearch.getValue("FLNM_ENCPT") == null || dmSearch.getValue("FLNM_ENCPT") == "") &&
        (dmSearch.getValue("EML_ADDR_ENCPT") == null || dmSearch.getValue("EML_ADDR_ENCPT") == "") &&
        (dmSearch.getValue("MBL_TELNO_ENCPT") == null || dmSearch.getValue("MBL_TELNO_ENCPT") == "") &&
        (dmSearch.getValue("USER_ID") == null || dmSearch.getValue("USER_ID") == "") &&
        (dmSearch.getValue("UNT_TASKWK_SE_CD") == null || dmSearch.getValue("UNT_TASKWK_SE_CD") == "") &&
        (dmSearch.getValue("INST_NM") == null || dmSearch.getValue("INST_NM") == "") 
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageRowCount", "20");
    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    var comPageIndex1 = app.lookup("comPageIndex1");
    comPageIndex1.redraw();
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
                    
        }
    });
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e){
    var grd1 = e.control;
    console.log("cellIndex", e.cellIndex);
    console.log("rowIndex", e.rowIndex);
    grd1.clearAllCheck();
    grd1.setCheckRowIndex(e.rowIndex, true); 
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

    var grd1 = app.lookup("grd1");
    var sels = grd1.getCheckRowIndices();
    
    //console.log("sels", sels);
    
    if (sels.length != 1) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsAddress = app.lookup("dsAddress");
    
    var row = dsAddress.getRowData(sels[0]);
    
    var dmResult = app.lookup("dmResult");
    dmResult.build(row);
    
    //var data = row["USER_ID"] + "|" + row["FLNM_ENCPT"] + "|" + row["SXDC_SE_CD"] + "|" + row["MBL_TELNO_ENCPT"] + "|" + row["EML_ADDR_ENCPT"] 
        //+ "|" + row["MSNGR_ID_ENCPT"] + "|" + row["UNT_SYSTEM"] + "|" + row["INST_NM"] + "|" + row["MEMBER_TYPE"] + "|" + row["MEMBER_NO"];
    
    //app.getHost().returnValue = data;
    app.getHost().returnValue = dmResult;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.reset();
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");

        }
    });
}
