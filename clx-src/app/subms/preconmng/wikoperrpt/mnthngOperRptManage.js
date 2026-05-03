/************************************************
 * @파일명 : wikOperRptManage.js
 * @프로그램명 :  
 * @작성자 : Lee Seoung Jae
 * @작성일자: 2022. 1. 12. 오전 9:50:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var loginInfo = util.Auth;
var typeInfo = 'READ'; //CRUD 타입

var auth = false; //쓰기 권한이 있는지 판단하는 변수
var rptCn = "";
var searchFlag = false; // 조회를 하지않고 저장을 선택 시 조회 후 저장 가능하다는 문구 띄우기 위한 변수

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 


/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            if (loginInfo.getUserInfo(app, "INST_NO") ==
                app.lookup("dsMnthngOperRpt").getValue(0, "INST_NO")) {
                auth = true;
            } else {
                auth = false;
            }
            
            app.lookup("cmnImageViewer").removeAllViewImage();
            app.lookup("cmnMultifileUpload1").getFiles(function() {
                var files = app.lookup("cmnMultifileUpload1").getFileList();
                app.lookup("cmnImageViewer").addViewImage(files);
            });
            
            if (psStatus == "READ" || psStatus == "UPDATE") {
                setBtnVisible(psStatus);
                
                app.lookup("cmb1").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "BIZ_YR"));
                app.lookup("cmb4").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "INST_NO"));
                app.lookup("cmb5").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "SRVC_EXCN_BIZ_NO"));
                app.lookup("cmb6").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "RESRCE_NO"));
                app.lookup("cmb3").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "SEMSTR_SE_CD"));
                app.lookup("opt24").value = app.lookup("dsMnthngOperRpt").getValue(0, "APLY_YMD");
                app.lookup("cmb2").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "RPT_MM"), false);
                app.lookup("opt5").value = app.lookup("dsMnthngOperRpt").getValue(0, "APLY_PIC_NM");
                app.lookup("cmntelno1").value = app.lookup("dsMnthngOperRpt").getValue(0, "MBL_TELNO_ENCPT");
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
            } else if (psStatus == "save") {
                setDtlCrud(psStatus);
                setBtnVisible("READ");
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            }
            app.lookup("grpSearch").redraw();
            
            app.lookup("grpMnthngOperHrPrecon").redraw();
            app.lookup("grpMnthngAtendLinkPrecon").redraw();
            app.lookup("grpAppr").redraw();
            app.lookup("grpPhoto").redraw();
            app.lookup("grpFile").redraw();
        }
    });
}

/**
 * 등록/수정 시 검색 목록 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doSearchList(psStatus) {
    rptCn = app.lookup("cmnAutoHeightTextarea1").value;
    //조회 서브미션 호출
    util.Submit.send(app, "subSearchList", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("dsMnthngOperHrPrecon").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("cmnAutoHeightTextarea1").value = rptCn;
            setBtnVisible(psStatus);
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            
            app.lookup("grpSearch").redraw();
            app.lookup("grpMnthngOperHrPrecon").redraw();
            app.lookup("grpMnthngAtendLinkPrecon").redraw();
            app.lookup("grpAppr").redraw();
            app.lookup("grpPhoto").redraw();
            app.lookup("grpFile").redraw();
            searchFlag = false;
        }
    });
}

/**
 * 데이터 저장
 */
function doSave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            //저장여부
            app.setAppProperty("mbIsSave", true);
            if (psStatus == "DELETE") {
                var voHostApp = app.getHostAppInstance();
                
                if (voHostApp.hasAppMethod("selectMdiItem")) {
                    voHostApp.callAppMethod("selectMdiItem", 1, app.getAppProperty("mbIsSave"));
                }
            } else {
                doList("save");
            }
        }
    });
}

/**
 * 리스트로부터 넘어온 데이터 초기화, 초기 세팅
 */
function setDtlData(psType, psData) {
    app.lookup("cmb1").focus();
    
    //이전 조회값들 초기화
    app.lookup("dmDtlParam").clear();
    app.lookup("dmSearch").clear();
    app.lookup("dsMnthngOperHrPrecon").clear();
    app.lookup("dsMnthngAtendLinkPrecon").clear();
    app.lookup("dsMnthngOperRpt").clear();
    app.lookup("cmnImageViewer").removeAllViewImage();
    
    typeInfo = 'READ';
    auth = false;
    searchFlag = false;
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        app.lookup("dmDtlParam").build(psData);
        if (psType == "CREATE") {
            app.lookup("dsMnthngOperRpt").clear();
            app.lookup("dsMnthngOperHrPrecon").clear();
            app.lookup("dsMnthngOperRpt").insertRowData(0);
            
            setDtlCrud(psType);
            
        } else if (psType == "READ") {
            setDtlCrud(psType);
            if (typeInfo != "READ") {
                doList(psType);
            }
        }
    });
    
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var voHostApp = app.getHostAppInstance();
    
    if (psType == "READ") {
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setReadOnly(app, true, "grpSearch");
        
        typeInfo = "READ";
        
        app.lookup("cmnMultifileUpload1").removeAllFiles();
        app.lookup("cmnImageViewer").removeAllViewImage();
        
        doList(typeInfo);
    } else if (psType == "save") {
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setReadOnly(app, true, "grpSearch");
        
        typeInfo = "READ";
        
    } else {
        if (psType == "CREATE") {
            app.lookup("cmb1").value = loginInfo.getUserInfo(app, "INST_NO");
            if (app.lookup("cmb6").getItemByValue(app.lookup("dmDtlParam").getValue("RESRCE_NO")))
                app.lookup("cmb6").selectItemByValue(app.lookup("dmDtlParam").getValue('RESRCE_NO'));
            else
                app.lookup("cmb6").selectItemByValue(app.lookup("dsResrce").getValue(0, 'RESRCE_NO'));
            typeInfo = "CREATE";
            app.lookup("cmb1").value = moment().format("YYYY");
            app.lookup("opt5").value = util.Auth.getUserInfo(app, "USER_NM");
            app.lookup("cmntelno1").value = util.Auth.getUserInfo(app, "MOBILE");
            app.lookup("cmb4").selectItemByValue(util.Auth.getUserInfo(app, "INST_NO"));
            
            
            util.Control.setReadOnly(app, false, "grpData");
            util.Control.setReadOnly(app, false, "grpSearch");
            
            app.lookup("cmb1").focus();
        }
        if (psType == "UPDATE") {
            util.Control.setReadOnly(app, false, "grpData");
            util.Control.setReadOnly(app, true, "grpSearch");
            typeInfo = "UPDATE";
        }
    }
    setBtnVisible(psType);
    util.Control.redraw(app, "grpData");
}

/**
 * 버튼 visible 셋팅
 */
function setBtnVisible(psType) {
    app.lookup("grpFltBtns").visible = true;
    if (psType == "READ") {
        if (auth == true) {
            util.Control.setVisible(app, true, ["btnRevise", "btnList", "btnDelete"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, false, ["btnRevise", "btnList", "btnDelete", "btnSave"]);
            util.Control.setVisible(app, true, ["btnList"]);
        }
    } else if (psType == "LIST") {
        app.lookup("grpFltBtns").visible = false;
    } else if (psType == "UPDATE") {
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btnList"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    } else {
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnList", "btnSave"]);
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    // 교육기간 초기값 임시적용 (현재일 + 7일)
    // 시작일 초기값은 컴포넌트에서 현재일자를 받아옴(바인딩된 데이터맵의 defaultValue = Today)
    // 현재 화면에서 현재일자를 받아와서 넣어줘도 가능함 moment().format("YYYYMMDD")
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDateRangePickerRangeBeforeValueChange2(e) {
    var cmnDateRangePicker = e.control;
    
    var vsStartDate = e.userData["startDate"];
    var vsEndDate = e.userData["endDate"];
    
    // 두 날짜 사이의 차이 계산(diff) moment.js 구글링
    var vnDayDuration = moment(vsEndDate).diff(moment(vsStartDate), "days");
    
    if (vnDayDuration > 6) {
        util.Msg.alert(app, "시작일자로 부터 최대 7일까지 조회 가능합니다.");
        // 이후 이벤트 동작 중단 처리
        e.preventDefault();
    }
    searchFlag = true;
}

/*
 * 사용자 정의 컨트롤에서 add-file 이벤트 발생 시 호출.
 */
function onCmnMultifileUpload1AddFile(e) {
    var cmnMultifileUpload1 = e.control;
    var vaNewFile = e.files;
    
    if (vaNewFile.length == 0) return false;
    
    // 조회시 파일을 업로드 할경우 
    // app.lookup("cmnMultifileUpload1").getFiles(); 로 해당하는 첨부파일들을 전부 파일업로드 컨트롤에 업로드합니다.
    // 이 후 var files = app.lookup("cmnMultifileUpload1").getFileList()로 파일을 가져와서
    // app.lookup("cmnImageViewer").addViewImage(files); 뷰어 이미지에 등록합니다.
    
    // 화면에 미리보기될 이미지 파일을 추가합니다. 전체 파일중 이미지 파일만 뷰어에 등록됩니다. 
    app.lookup("cmnImageViewer").addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 remove-file 이벤트 발생 시 호출.
 * 파일을 삭제 후 발생하는 이벤트입니다.
 */
function onCmnMultifileUpload1RemoveFile(e) {
    var cmnMultifileUpload1 = e.control;
    var vaNewFile = e.files;
    util.Msg.notify(app, "선택하신 파일이 삭제되었습니다");
    app.lookup("cmnImageViewer").removeViewImage(vaNewFile);
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    
    app.lookup("grpFltBtns").visible = false;
    var voHostApp = app.getHostAppInstance();
    
    if (voHostApp.hasAppMethod("selectMdiItem")) {
        voHostApp.callAppMethod("selectMdiItem", 1, app.getAppProperty("mbIsSave"));
    }
    
    setBtnVisible("LIST");
    app.setAppProperty("mbIsSave", false);
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    var btnRevise = e.control;
    searchFlag = false;
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var dsWikOperRpt = app.lookup("dsMnthngOperRpt");
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    dsWikOperRpt.setValue(0, "RESRCE_NO", app.lookup("cmb6").value);
    dsWikOperRpt.setValue(0, "INST_NO", app.lookup("cmb4").value);
    dsWikOperRpt.setValue(0, "SEMSTR_SE_CD", app.lookup("cmb3").value);
    dsWikOperRpt.setValue(0, "RPT_MM", app.lookup("cmb2").value);
    
    if (typeInfo == 'CREATE') {
        app.lookup("dsMnthngOperRpt").setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
    } else if (typeInfo == 'UPDATE') {
        app.lookup("dsMnthngOperRpt").setRowStateAll(cpr.data.tabledata.RowState.UPDATED);
    }
    var checkFlag = false;
    
    util.Submit.send(app, "subCheck", function(pbSuccess){
    	if(pbSuccess){
    	    if(app.lookup("subCheck").getMetadata("CHECK1") > 0){
    	        checkFlag = true;
    	    }else{
    	        util.Msg.alert(app, "선택하신 사업연도, 실행사업, 교육과정, 학기가 맞지 않습니다. \n 다시 확인해주세요.", null, null, "알림");
    	        return;
    	    }
    	}
    });
    if(checkFlag){
        if(typeInfo != 'UPDATE'){
            if(app.lookup("subCheck").getMetadata("CHECK2") != undefined){
                util.Msg.confirm(app, "저장된 월간업무보고가 있습니다. 덮어쓰시겠습니까?", null, function() {
                    //저장된 업무보고의 업무보고 일련번호
                    dsWikOperRpt.setValue(0, "TASKWK_RPT_SN", app.lookup("subCheck").getMetadata("CHECK2"));
                    //첨부파일 저장, 파일 저장 후 doSave함수 실행(서브미션)
                    app.lookup("cmnMultifileUpload1").send(doSave);
                });
            }else{
                util.Msg.confirm(app, "CRM-M001", null, function() {
                    //첨부파일 저장, 파일 저장 후 doSave함수 실행(서브미션)
                    app.lookup("cmnMultifileUpload1").send(doSave);
                }, null, "저장확인");
            }
        }else{
            util.Msg.confirm(app, "CRM-M001", null, function() {
                //첨부파일 저장, 파일 저장 후 doSave함수 실행(서브미션)
                app.lookup("cmnMultifileUpload1").send(doSave);
            }, null, "저장확인");
        }
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    setDtlCrud("READ");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    util.Msg.confirm(app, "CRM-M002", null, function() {
        if (userInfo["DEL_BUTTON_USE_YN"] != "Y") {
            util.Msg.alert(app, "삭제 권한이 없습니다.");
            return;
        }
        typeInfo = "DELETE";
        app.lookup("dsMnthngOperRpt").deleteRow(0);
        doSave("DELETE");
        
    }, null, "삭제확인");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear2(e) {
    var comBtnSearch1 = e.control;
    
    app.lookup("cmb1").value = loginInfo.getUserInfo(app, "INST_NO");
    if (typeInfo != 'UPDATE') {
        // 2023.06.02 이상훈 - DS변경(서비스실행사업 -> 자원)
        app.lookup("cmb6").selectItemByValue(app.lookup("dsResrce").getValue(0, 'RESRCE_NO'));
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    } else {
        // 2023.06.02 이상훈 - getValue 컬럼 변경 (서비스실행사업번호 -> 자원번호)
        app.lookup("cmb6").selectItemByValue(app.lookup("dsMnthngOperRpt").getValue(0, "RESRCE_NO"));
        
        app.lookup("cmnMultifileUpload1").removeAllFiles();
        app.lookup("cmnImageViewer").removeAllViewImage();
        doList(typeInfo);
        
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    var cmb6 = e.control;
    searchFlag = true;
}

/*
 * 사용자 정의 컨트롤에서 range-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDateRangePickerRangeValueChange(e) {
    var cmnDateRangePicker = e.control;
    var cmb6 = app.lookup("cmb6");
    
    if (!cmb6.getItemByValue(cmb6.value) || ValueUtil.isNull(cmb6.value)) {
        if (cmb6.getItemCount() == 1) {
            cmb6.selectItem(0);
        } else {
            cmb6.selectItem(1);
        }
    }
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmb2BeforeSelectionChange(e){
    var cmb2 = e.control;
    // 조회조건 유효성 체크
    if(app.lookup("cmb1").value == null || app.lookup("cmb1").value == ''){
        util.Msg.alert(app, "다른 필수 입력값을 입력 후 보고 월을 선택해 주세요.", null, null, "알림");
        console.log("1");
        return false;
    }
    if(!app.lookup("cmb6").value == null || app.lookup("cmb6").value == ''){
        util.Msg.alert(app, "다른 필수 입력값을 입력 후 보고 월을 선택해 주세요.", null, null, "알림");
        console.log("11");
        return false;
    }
    if(!app.lookup("cmb3").value == null || app.lookup("cmb3").value == ''){
        util.Msg.alert(app, "다른 필수 입력값을 입력 후 보고 월을 선택해 주세요.", null, null, "알림");
        console.log("12");
        return false;
    }
    if(!app.lookup("cmb5").value == null || app.lookup("cmb5").value == ''){
        util.Msg.alert(app, "다른 필수 입력값을 입력 후 보고 월을 선택해 주세요.", null, null, "알림");
        console.log("13");
        return false;
    }
    searchFlag = true;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    app.lookup("cmb2").selectItem(0, false);
    searchFlag = false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){
    var cmb5 = e.control;
    app.lookup("cmb2").selectItem(0, false);
    searchFlag = false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange2(e){
    var cmb6 = e.control;
    var idx = cmb6.getSelectedDataSetIndices();
    
    app.lookup("cmb2").selectItem(0, false);
    
    app.lookup('cmnDaterangePicker1').startDate = app.lookup("dsResrce").getValue(idx, "PVSN_BGNG_YMD");
    app.lookup('cmnDaterangePicker1').endDate = app.lookup("dsResrce").getValue(idx, "PVSN_END_YMD");
    
    searchFlag = false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    var cmb3 = e.control;
    app.lookup("cmb2").selectItem(0, false);
    searchFlag = false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e){
    var cmb2 = e.control;
    doSearchList();
}
