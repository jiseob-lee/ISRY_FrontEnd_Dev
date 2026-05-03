/************************************************
 * @파일명 : ITGCMS_SC_103_02.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 10. 오전 9:24:38
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.21 Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var newRelmNo = 0;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    if(psStatus == "save"){
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                //검색조건 공통코드조회
                //doList();
                app.lookup("grpSearch").redraw();
            }
        });
    }
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    var grd = app.lookup("grd1");
//    var ds = app.lookup("ds1");
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    // 설문 진행 상태 체크 진행 중일 경우 저장 불가.
    if(statusCheck()) {
        return;
    }
    // if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    var cmb1 = app.lookup("cmb1").value;
    
    if(checkValidate()){
        util.Msg.alert(app, "설문지 정보를 입력해주세요.");
        return;
    }
    // console.log("숫자", grd.getRowCount());
    if (grd.getRowCount() == 0) {
        util.Msg.alert(app, "설문 문항을 등록해주세요.");
        return;
    }
    
    // 그리드 내 컬럼 유효성 체크
    // if (!util.validate(app, "grdId")) return false;
    console.log("관리번호", dmSrvyDtl.getValue("QUSTNB_MNG_NO"));
    if (null != dmSrvyDtl.getValue("QUSTNB_MNG_NO")) {
        dmSrvyDtl.setValue("TYPE", "MODIFY");
    } else {
        dmSrvyDtl.setValue("TYPE", "INSERT");
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            console.log("저장 후 데이터 ::::: ", dmSrvyDtl.getValue("TRPR_INFO_NO"));
            doList("save");
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    
    util.Dialog.open(app, "appId", "appTitle", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            
        }
        
    }, initValue);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /** @type cpr.data.DataMap */
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    var dialog = e.control;
    var initValue = app.getHostProperty("initValue");
    
    dmSrvyDtl.setValue("QUSTNB_TMPT_MNG_NO" ,initValue["QUSTNB_TMPT_MNG_NO"]);
    dmSrvyDtl.setValue("QUSTNB_MNG_NO" ,initValue["QUSTNB_MNG_NO"]);
    dmSrvyDtl.setValue("TASKWK_SYS_SE_CD" ,initValue["TASKWK_SYS_SE_CD"]);
    dmSrvyDtl.setValue("QUSTNB_NM" ,initValue["QUSTNB_NM"]);
    dmSrvyDtl.setValue("SRVY_PURPS_CN" ,initValue["SRVY_PURPS_CN"]);
    dmSrvyDtl.setValue("SRVY_WRT_GUIDAN_CN" ,initValue["SRVY_WRT_GUIDAN_CN"]);
    dmSrvyDtl.setValue("SRVY_BGNG_YMD" ,initValue["SRVY_BGNG_YMD"]);
    dmSrvyDtl.setValue("SRVY_END_YMD" ,initValue["SRVY_END_YMD"]);
    dmSrvyDtl.setValue("SRVY_TRGT_SE_CD" ,initValue["SRVY_TRGT_SE_CD"]);
    dmSrvyDtl.setValue("SRVY_PRGRS_STTS_SE_CD" ,initValue["SRVY_PRGRS_STTS_SE_CD"]);
    dmSrvyDtl.setValue("WRTR_ID" ,initValue["WRTR_ID"]);
    dmSrvyDtl.setValue("WRTR_NM" ,initValue["WRTR_NM"]);
    dmSrvyDtl.setValue("TRPR_INFO_NO" ,initValue["TRPR_INFO_NO"]);
    console.log("이거 뭐 나와?", dmSrvyDtl.getValue("TRPR_INFO_NO"));

    util.Control.redraw(app, ["grpSearchContents"]);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회
            doList();
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
}

/*
 * "채점영역" 버튼(btnAdd11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd11Click(e) {
    var btnAdd11 = e.control;
    
    var initValue = {
        "QUSTNB_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO"), 
        "QUSTNB_TMPT_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_TMPT_MNG_NO"), 
    };
    
    if(null == util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO")) {
        util.Msg.alert(app, "설문지 생성이 선행되어야 합니다.");
        return;
    }
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtGrdngRealmPopup", "설문지 채점영역 설정", 940, 760, function() {
        
    }, initValue);
}

/*
 * "채점기준" 버튼(btnAdd12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd12Click(e) {
    var btnAdd12 = e.control;
    console.log(util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_TMPT_MNG_NO"));
    
    // 좌표!!
    var initValue = {
        "QUSTNB_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO"),
        "QUSTNB_TMPT_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_TMPT_MNG_NO"), 
    };
    if(null == util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO")) {
        util.Msg.alert(app, "설문지를 생성이 선행되어야 합니다.");
        return;
    }
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtGrdngCrtrPopup", "설문지 채점기준 설정", 940, 760, function() {
        doList();
    }, initValue);
}

/*
 * "영역추가" 버튼(btnAdd10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd10Click(e) {
    var btnAdd10 = e.control;
    var dslist = app.lookup("dsList");
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/QustnbRelmPopup", "설문지 영역 생성", 640, 540, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            var rtRows = returnValue["rowDatas"];  
            var rtEsntalNm =returnValue["relmNm"];
            var relmNo = ++newRelmNo;
            var dataObj = new Object();
            
            var rowData;
            
            for(var i=0; i <rtRows.length;i++){
                rtRows[i]["QUSTNB_RELM_ESNTAL_NM"] = rtEsntalNm;
                rtRows[i]["QUSTNB_RELM_MNG_NO"] = relmNo+"";
                rowData = dslist.addRowData(rtRows[i]);               
            }
            
            var vnRowIdx = rowData.getIndex();
            util.Grid.selectRow(app, "grd1", vnRowIdx, false);
            var test = util.Grid.getRowCount(app, "grd1");
            console.log(rtRows);
            console.log("test RowCnt ", test);
            
            util.Control.redraw(app, "grp1");
        }
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    });
}

/*
 * "항목추가" 버튼(btnAdd8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd8Click(e) {
    var btnAdd8 = e.control;
    var dslist = app.lookup("dsList");
    var grd = app.lookup("grd1");
    
    var rowIndex = grd.getSelectedRowIndex();
    
   
    if(rowIndex == -1){
        util.Msg.alert(app, "영역을 먼저 추가 하십시오.");
        return false;
    }
    
    var initValue = {
        "QUSTNB_MNG_NO": dslist.getRow(rowIndex).getValue("QUSTNB_MNG_NO"),
        "QUSTNB_RELM_MNG_NO": dslist.getRow(rowIndex).getValue("QUSTNB_RELM_MNG_NO"),
        "QUSTNB_RELM_ESNTAL_NM": dslist.getRow(rowIndex).getValue("QUSTNB_RELM_ESNTAL_NM")
    };
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/QesitmChcPopup", "설문문항 선택", 640, 540, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            var rtRows = returnValue["rowDatas"];  
            
            for(var i=0; i <rtRows.length;i++){
                dslist.insertRowData(rowIndex, true, rtRows[i]);
               
            }
            
            util.Control.redraw(app, "grp1");
        }
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    }, initValue);
}

/*
 * "위로" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    console.log("rwCount", rowCount);
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var prevRow = null;
    if (rowIndex - 1 >= 0) {
        prevRow = ds.getRow(prevRowIndexSameLevel(ds, rowIndex));
    }
    
    var row = ds.getRow(rowIndex);
    
    if (row.getValue("QUSTNB_RELM_MNG_NO") != prevRow.getValue("QUSTNB_RELM_MNG_NO")) {
        return;    
    }
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex, "small");
    var prevIdx = prevRowIndexSameLevel(ds, rowIndex);
    console.log("prevIdx", prevIdx);
    if (prevRow != null) {
        var newRowData = row.getRowData();
        
        for (var i = nextIdx - 1; i >= rowIndex; i--) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.insertRowData(prevIdx + i, false, selectedRows[selectedRows.length - i - 1]);
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.deleteRow(rowIndex + selectedRows.length + i);
        }
        
        ds.commit();
        
        grd.selectRows([prevIdx]);
    }
}

/*
 * "아래로" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDownClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    
    /** @type cpr.data.DataSet */
    var ds = app.lookup("dsList");
    
    /** @type cpr.controls.Grid */
    var grd = app.lookup("grd1");
    
    var rowCount = ds.getRowCount();
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var nextRow = null;
    if (rowIndex + 1 < rowCount) {
        nextRow = ds.getRow(nextRowIndexSameLevel(ds, rowIndex));
    }
    
    
    var row = ds.getRow(rowIndex);
    
    var selectedRows = Array();
    var nextIdx = nextRowIndexSameLevel(ds, rowIndex);
    var nextIdx2 = nextIdx == ds.getRowCount() ? ds.getRowCount() - 1 : nextRowIndexSameLevel(ds, nextIdx, "small");
    
    if (row.getValue("QUSTNB_RELM_MNG_NO") != nextRow.getValue("QUSTNB_RELM_MNG_NO")) {
        return;    
    }
    
    if (nextRow != null) {
        var newRowData = row.getRowData();
        
        if (nextIdx == ds.getRowCount()) {
            return;
        }
        
        for (var i = rowIndex; i < nextIdx; i++) {
            selectedRows.push(ds.getRow(i).getRowData());
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.insertRowData(nextIdx2 + i, false, selectedRows[i]);
        }
        
        for (var i = 0; i < selectedRows.length; i++) {
            ds.deleteRow(rowIndex + i);
        }
        
        ds.commit();
        grd.selectRows([rowIndex + nextIdx2 - nextIdx]);
    }
    
}

function prevRowIndexSameLevel(ds, rowIndex) {
    
    var header = ds.getHeader("CMMNS_CD_LEVELA_NO");
    //console.log("header", header);
    
    if (header == null) {
        var rowCount = ds.getRowCount();
        return rowIndex < 1 ? 0 : rowIndex - 1;
    }
    
    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + currRow.getValue("CMMNS_CD_LEVELA_NO"));
    
    //console.log("findRows2", findRows);
    
    var prevIdx = rowIndex;
    
    for (var i = 0; i < findRows.length; i++) {
        if (rowIndex > findRows[i].getIndex()) {
            prevIdx = findRows[i].getIndex();
        } else {
            if (i == 0) {
                return -1;
            } else if (findRows[i - 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                return -1;
            } else {
                return prevIdx;
            }
        }
    }
    
    return -1;
}

function nextRowIndexSameLevel(ds, rowIndex, small) {
    
    var header = ds.getHeader("CMMNS_CD_LEVELA_NO");
    //console.log("header", header);
    
    if (header == null) {
        var rowCount = ds.getRowCount();
        return rowIndex + 1 >= rowCount ? rowCount : rowIndex + 1;
    }
    
    var currRow = ds.getRow(rowIndex);
    var currLevel = currRow.getValue("CMMNS_CD_LEVELA_NO");
    
    var findRows = ds.findAllRow("CMMNS_CD_LEVELA_NO <= " + currRow.getValue("CMMNS_CD_LEVELA_NO"));
    
    console.log("findRows1", findRows);
    
    if (findRows[findRows.length - 1].getIndex() == rowIndex) {
        return ds.getRowCount();
    }
    
    var nextIdx = rowIndex;
    
    for (var i = findRows.length - 1; i >= 0; i--) {
        if (rowIndex < findRows[i].getIndex()) {
            nextIdx = findRows[i].getIndex();
        } else {
            if (rowIndex == nextIdx) {
                return ds.getRowCount();
            } else {
                if (small != "small" && findRows[i + 1].getValue("CMMNS_CD_LEVELA_NO") < currRow.getValue("CMMNS_CD_LEVELA_NO")) {
                    return ds.getRowCount();
                } else {
                    return nextIdx;
                }
            }
        }
    }
    
    return ds.getRowCount();
}

/*
 * "선택형추가" 버튼(btnAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd4Click(e){
    var btnAdd4 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/QesitmChtyPopup", "선택형 문항추가", 440, 540, function() {
        
    });
    
}

/*
 * "영역삭제" 버튼(btnAdd9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd9Click(e){
    var btnAdd9 = e.control;
    //셀렉트 로우가 속한 영역을 통으로 삭제
    
    // 이거 세개로 구분 함. 영역 삭제시 해당 값이 일치하는 목록 grd1 에서 모조리 삭제 하면 됨.
    
//    "QUSTNB_MNG_NO": dslist.getRow(rowIndex).getValue("QUSTNB_MNG_NO"),
//    "QUSTNB_RELM_MNG_NO": dslist.getRow(rowIndex).getValue("QUSTNB_RELM_MNG_NO"),
//    "QUSTNB_RELM_ESNTAL_NM": dslist.getRow(rowIndex).getValue("QUSTNB_RELM_ESNTAL_NM")
    var grpList = app.lookup("grpList");
    var grd = app.lookup("grd1");
    
    var rowIndex = grd.getSelectedRowIndex();
    
    if (rowIndex == -1) {
        return;
    }
    
    var mngNo = grd.getRow(rowIndex).getValue("QUSTNB_RELM_MNG_NO");
    
    for (var i=0;i<grd.getRowCount();i++) {
        console.log(i + "순서", grd.getRow(i).getValue("QUSTNB_RELM_MNG_NO"));
        if (mngNo == grd.getRow(i).getValue("QUSTNB_RELM_MNG_NO")) {
            grd.deleteRow(i);
            // 삭제 되는 시점에 grid 의 갯수가 같이 줄어드는 이슈 때문에. count 도 같이 줄여줌.
            i--;
        }
    }
}

/*
 * "항목삭제" 버튼(btnAdd7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd7Click(e){
    var btnAdd7 = e.control;
    //선택로우를 삭제
    var grd = app.lookup("grd1");
    util.Msg.confirm(app, "항목을 삭제 하시겠습니까?", null, function() {
        var rowIndex = grd.getSelectedRowIndex();
        
        if (rowIndex == -1) {
            return;
        }
        
        grd.deleteRow(rowIndex);
    });
}

/*
 * "미리보기" 버튼(btnAdd13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd13Click(e){
    var btnAdd13 = e.control;
    
    // 관리자면 Y, 사용자면 N으로 MNGR_YN 을 셋팅하여 넘기면 된다.
    var initValue = {
        "QUSTNB_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO"),
        "MNGR_YN": "Y",
        "PREVEW_YN" : "Y"
    };
    
    //util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtDtlPopup", "설문지 미리보기", 940, 760, function() {
    util.Dialog.open(app, "app/itgcm/outsdsrvyptcptn/CmmnsSurvshtDtlPopup", "설문지 미리보기", 940, 760, function() {
        
    }, initValue);
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    app.close();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    doSave();
}

function checkValidate() {
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    if (dmSrvyDtl.getValue("QUSTNB_NM") == "" || dmSrvyDtl.getValue("QUSTNB_NM") == null) {
        console.log("1");
        return true; 
    }
    if (dmSrvyDtl.getValue("SRVY_PURPS_CN") == "" || dmSrvyDtl.getValue("SRVY_PURPS_CN") == null) {
        console.log("2");
        return true; 
    }
    if (dmSrvyDtl.getValue("SRVY_WRT_GUIDAN_CN") == "" || dmSrvyDtl.getValue("SRVY_WRT_GUIDAN_CN") == null) {
        console.log("3");
        return true; 
    }
    if (dmSrvyDtl.getValue("SRVY_BGNG_YMD") == "" || dmSrvyDtl.getValue("SRVY_BGNG_YMD") == null) {
        console.log("4");
        return true; 
    }
    if (dmSrvyDtl.getValue("SRVY_END_YMD") == "" || dmSrvyDtl.getValue("SRVY_END_YMD") == null) {
        console.log("5");
        return true; 
    }
    if (dmSrvyDtl.getValue("TRPR_INFO_NO") == "__" || dmSrvyDtl.getValue("TRPR_INFO_NO") == null) {
        console.log("6");
        return true; 
    }
    
    return false;
}

/*
 * "설문시작" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e){
    var btnAdd3 = e.control;
    var grd = app.lookup("grd1");
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    var dsGrdngRelmList = app.lookup("dsGrdngRelmList");
    var dsResultCrtrList = app.lookup("dsResultCrtrList");
    
    // 설문 시작 전제 조건 
    // 채점영역, 채점기준, 설문정보. 설문대상 선택. 설문기간내에 들어와야 함.
    if (null == dmSrvyDtl.getValue("QUSTNB_MNG_NO")) {
        util.Msg.alert(app, "설문 문항을 등록해주세요.");
        return;
    }
    if(checkValidate()){
        util.Msg.alert(app, "설문지 정보를 입력해주세요.");
        return;
    }
    if (grd.getRowCount() == 0) {
        util.Msg.alert(app, "설문 문항을 등록해주세요.");
        return;
    }
    if (dsGrdngRelmList.getRowCount() == 0) {
        util.Msg.alert(app, "채점영역 을 등록해주세요.");
        return;
    }
    if (dsResultCrtrList.getRowCount() == 0) {
        util.Msg.alert(app, "채점기준을 등록해주세요.");
        return;
    }
    
    util.Msg.confirm(app, "설문시작 상태로 변경하시겠습니까?\n대상자 설문 참여시 수정 및 중지가 불가능 합니다.", null, function() {
        dmSrvyDtl.setValue("TYPE", "START");
        util.Submit.send(app, "subStatus", function(pbSuccess) {
            if (pbSuccess) {
                // 채점영역, 채점기준, 설문정보. 설문대상 선택. 설문기간내에 들어와야 함.
                returnCheck();
                // app.lookup("grpSearch").redraw();
            }
        });
    });    
     
}

function returnCheck() {
    var dmReturn = app.lookup("dmReturn");
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    var result = dmReturn.getValue("RETURN_TYPE");
    var type = dmSrvyDtl.getValue("TYPE");
    
    
    // RESULT_TYPE 01: PASS 02: 종료일자 이슈 , 03: 응답 여부.
    if ("02" == result) {
        util.Msg.alert(app, "설문 종료일자가 오늘보다 이릅니다.\n 변경 후 시도해주십시오.");
    } else if ("03" == result) {
        util.Msg.alert(app, "해당 설문에 대한 참여가 확인 되었습니다.\n참여자가 있는 설문은 중지 할 수 없습니다. \n 관리자에게 문의 바랍니다.");
    } else {
        if ("START" == type) {
            util.Msg.alert(app, "설문이 시작 되었습니다.\n 대상자에게 안내 해주세요.");
        }else {
            util.Msg.alert(app, "설문이 중지 되었습니다.");
        }
        doList();
    }
}

/*
 * "설문중지" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click2(e){
    var btnAdd2 = e.control;
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    util.Msg.confirm(app, "설문중지 상태로 변경하시겠습니까?\n대상자 설문 참여시 수정 및 중지가 불가능 합니다.", null, function() {
        dmSrvyDtl.setValue("TYPE", "STOP");
        util.Submit.send(app, "subStatus", function(pbSuccess) {
            if (pbSuccess) {
                // 채점영역, 채점기준, 설문정보. 설문대상 선택. 설문기간내에 들어와야 함.
                returnCheck();
                // app.lookup("grpSearch").redraw();
            }
        });
    });
}

// 설문 시작 여부 체크 
// true로 리턴시 진행 중지.
function statusCheck() {
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    if ("02" == dmSrvyDtl.getValue("SRVY_PRGRS_STTS_SE_CD")) {
        util.Msg.alert(app, "설문이 진행중인 경우 수정 할 수 없습니다.");
        return true;
    }
    return false;
}

/*
 * "결과보기" 버튼(btnAdd14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd14Click(e){
    var btnAdd14 = e.control;
    // 결과 보기 기능 추가 2022-07-14
    // 취합하여 정리 하는걸로.
    util.Msg.alert(app, "업무단 결과 판정 결과 취합 대기 중\n 개발 대기");
}

/*
 * "미리보기2" 버튼(btnAdd12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd12Click3(e){
    
      // 관리자면 Y, 사용자면 N으로 MNGR_YN 을 셋팅하여 넘기면 된다.
    var initValue = {
        "QUSTNB_MNG_NO": util.DataMap.getValue(app, "dmSrvyDtl", "QUSTNB_MNG_NO"),
        "MNGR_YN": "Y" 
    };
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtDtlPopup2", "설문지 미리보기", 940, 760, function() {
        
    }, initValue);
    
}
