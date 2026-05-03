/************************************************
 * @파일명 : atendCrtf.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 8. 12. 오전 11:27:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var isSave = false;
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doCreateList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsList = app.lookup("dsList");
            var dsAtendSittn = app.lookup("dsAtendSittn");
            
            for (var i = 0; i < dsAtendSittn.getRowCount(); i++) {
                dsAtendSittn.setValue(i, "TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));
                dsAtendSittn.setValue(i, "CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
                dsAtendSittn.setValue(i, "TRPR_REAL_RESDNC_ADDR", app.lookup("dsDetailInfo").getValue(0, "ADDR"));
            }
            
            dsAtendSittn.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            app.lookup("grd1").selectRadio(0);
            
            util.Control.redraw(app, "grpData");
            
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
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var voDsList = app.lookup("dsAtendSittn");
            var voDmDtlParam = app.lookup("dmRenu");
            
            //저장 후 상세화면으로 조회
            doRedraw();
            
        }
    });
}

// 리스트목록 및 저장시 상세화면 호출
function selectDtlList(psStatus) {
    var voDmDtlParam = app.lookup("dmRenu");
    
    var voInitValue = app.getHostProperty("initValue");
    
    //팝업 상세 클릭시 dmRenu로 데이터 세팅
    if (voInitValue != null && voInitValue != '') {
        voDmDtlParam.clear();
        voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voInitValue["CRTF_ISSU_MNG_NO"]);
        voDmDtlParam.setValue("CRTF_SE_CD", voInitValue["CRTF_SE_CD"]);
    }
    
    //상세 조회 서브미션
    doRedraw();
}

//상세조회 서브미션
function doRedraw(psStatus) {
    var voDsList = app.lookup("dsList");
    
    util.Submit.send(app, "subRedraw", function(pbSuccess) {
        if (pbSuccess) {
            
            app.lookup("grp5").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
            app.lookup("grp3").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
            
            var dsDetail = app.lookup("dsDetailInfo");
            app.lookup("grd2").deleteColumn(0);
            
            setDtlCrud("READ");
            
            util.Control.redraw(app, "grpData");
            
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

//사용용도, 제출처 수정
function doUpdate(pbStatus){
    
    util.Submit.send(app, "subUpdate", function(pbSuccess){
        if(pbSuccess){
            
            doRedraw();
            setDtlCrud("READ");
            isSave = true;
        }	
    });
}


function setDtlCrud(psType){
	
	if(psType == "READ"){
	    
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlSave2", "btnDtlCancel"]);
        util.Control.setVisible(app, true, ["btnList", "btnDtlRevise"]);
        util.Control.setReadOnly(app, true, "grpData");
    
	}else if(psType == "UPDATE"){
	    
	    util.Control.setVisible(app, true, ["btnDtlSave2", "btnDtlCancel"]);
	    util.Control.setVisible(app, false, "btnDtlRevise");
	    util.Control.setReadOnly(app, false, ["grpData", "grpCont4"]);
	    util.Control.setReadOnly(app, true, "grpCont1");
        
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
    
    app.lookup("dsDetailInfo").addRowData(0);
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue["CRTF_ISSU_MNG_NO"] != null) {
        
        // 리스트에서의 상세조회 화면 호출
        selectDtlList();
        
    } else {
        // 증명서 등록시
        app.lookup("grp5").setBindContext(new cpr.bind.DataRowContext(app.lookup("dsDetailInfo"), 0));
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                
                app.lookup("dmRenu").setValue("CRTF_SE_CD", "08");
                
                util.Control.redraw(app, "grpData");
            }
        });
        
    }
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb6Click( /* cpr.events.CMouseEvent */ e) {
    
    /** 
     * @type cpr.controls.SearchInput
     */
    
    var sipb6 = e.control;
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop", "대상자 정보 조회", 1280, 600, function(e) {
        
        var dialog = e.control;
        /**
         * @type cpr.data.RowConfigInfo
         */
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            
            //리턴값 설정
            dsDetailInfo.build([voReturnVal]);
            
            util.Control.redraw(app, "grpData");
        }
        
        if (dsDetailInfo.getValue(0, "TRPR_INFO_NO") != null) {
            
            doCreateList();
        }
    }, {
        CHK_CD: "6"
        , TRPR_NM: app.lookup("sipb6").value
        , CRTF_CODE: "Y"
    });
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e) {
    var btnDtlClose = e.control;
    app.close(isSave);
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e) {
    var btnDtlSave = e.control;
    var checkedRow = app.lookup("grd2").getCheckRowIndices();
    var dsAtendSittn = app.lookup("dsAtendSittn");
    var dmRenu = app.lookup("dmRenu");
    
    if (ValueUtil.isNull(app.lookup("sipb6").value)) {
        
        util.Msg.alert(app, "WRN-M001", "대상자 선택", function() {}, "경고");
        
    } else if (checkedRow.length == 0) {
        
        util.Msg.alert(app, "WRN-M001", "출석상황 선택", function() {}, "경고");
        
    } else if (ValueUtil.isNull(app.lookup("ipb1").value)) {
        
        util.Msg.alert(app, "WRN-M001", "사용용도", function() {}, "경고");
        
    } else if (ValueUtil.isNull(app.lookup("ipb2").value)) {
        
        util.Msg.alert(app, "WRN-M001", "제출처", function() {}, "경고");
        
    } else {
        //저장서브미션
        util.Msg.confirm(app, "CRM-M001", "", function() {
            app.lookup("dsList").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            dsAtendSittn.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            checkedRow.forEach(function(idx) {
                dsAtendSittn.setValue(idx, "CRTF_SE_CD", dmRenu.getValue("CRTF_SE_CD"));
                dsAtendSittn.setValue(idx, "USE_FSBTY_NM", app.lookup("ipb1").value);
                dsAtendSittn.setValue(idx, "RCPDSK_NM", app.lookup("ipb2").value);
                dsAtendSittn.setRowState(idx, cpr.data.tabledata.RowState.INSERTED);
            });
            
            doSave();
            util.Msg.notify(app, "INF-M000", "저장되었습니다.");
        });
        
    }
    
}

/*
 * "출력" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var btnList = e.control;
    var voDmRenu = app.lookup("dmRenu");
    voDmRenu.setValue('NM_DECPT', app.lookup('dsList').getValue(0, "TRPR_NM_ENCPT"));
    voDmRenu.setValue('OFFCS_INST_NO', app.lookup('dsList').getValue(0, "INST_NO"));
    
    var initValue = voDmRenu.getDatas();
    
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function() {
        
    }, initValue);
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(e){
    var btnDtlRevise = e.control;
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(e){
    var btnDtlCancel = e.control;
    
    setDtlCrud("READ");
}

/*
 * "저장2" 버튼(btnDtlSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSave2Click(e){
    var btnDtlSave2 = e.control;
    
    doUpdate();
    
}
