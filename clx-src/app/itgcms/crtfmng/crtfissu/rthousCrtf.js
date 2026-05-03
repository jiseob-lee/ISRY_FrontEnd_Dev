/************************************************
 * @파일명 : rthousCrft.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 8. 12. 오후 2:54:00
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
                    
            //insert row를 위해 값 저장
            app.lookup("dmRenu").setValue("INST_NO", dsList.getValue(0, "INST_NO"));
            
            dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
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
 * @param void
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            var voDsList = app.lookup("dsList");
            var voDmDtlParam = app.lookup("dmRenu");
            
            voDmDtlParam.clear();
            voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voDsList.getValue(0, "CRTF_ISSU_MNG_NO"));
            voDmDtlParam.setValue("CRTF_SE_CD", voDsList.getValue(0, "CRTF_SE_CD"));
            
            //저장 후 상세화면으로 조회
            doRedraw();
            
        }
    });
}

/**
 * 리스트목록 및 저장시 상세화면 호출
 * @param pbStatus
 */
function selectDtlList(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmRenu");
    
    var voInitValue = app.getHostProperty("initValue");
    
    //팝업 상세 클릭시 dmRenu로 데이터 세팅
    if (voInitValue != null && voInitValue != '') {
        voDmDtlParam.clear();
        
        //        voDmDtlParam.build(voInitValue);
        voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voInitValue["CRTF_ISSU_MNG_NO"]);
        voDmDtlParam.setValue("CRTF_SE_CD", voInitValue["CRTF_SE_CD"]);
    }
    
    app.lookup("grp5").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    app.lookup("grp3").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    
    //상세 조회 서브미션
    doRedraw();
}

/**
 * 상세조회 서브미션
 * @param pbStatus
 */
function doRedraw(psStatus) {
    util.Submit.send(app, "subRedraw", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsDetail = app.lookup("dsDetailInfo");
            app.lookup("grd1").deleteColumn(0);
            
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

/**
 * 사용용도, 제출처 수정
 * @param pbStatus
 */
function doUpdate(pbStatus){
    
    util.Submit.send(app, "subUpdate", function(pbSuccess){
        if(pbSuccess){
            
            doRedraw();
            setDtlCrud("READ");
            isSave = true;
        }   
    });
}


/**
 * 입소기간 구하기(년 월 일)
 * @param startDate, endDate (시작일자, 종료일자) 년 월 일을 넘김
 */
function getEntrncPrd(bgngYmd, trmnYmd) {
    
    var strDate = new Date(bgngYmd.substring(0,4), bgngYmd.substring(4,6), bgngYmd.substring(6,8));
    var endDate = new Date(trmnYmd.substring(0,4), trmnYmd.substring(4,6), trmnYmd.substring(6,8));
    
    var currDay = 24 * 60 * 60 * 1000; // 시 * 분 * 초 * 밀리세컨
    var currMonth = currDay * 30; //월
    var currYear = currMonth * 12; //년

    var diff = endDate.getTime() - strDate.getTime() + currDay; //milliseconds
    
    var yy = parseInt(diff/currYear);
    var mm = parseInt(diff/currMonth) % 12;
    var dd = parseInt(diff/currDay) - (yy * 365 + mm * 30);

    return { PRD_YR : yy,
             PRD_MM : mm,
             PRD_DD : dd,
            };     
}

/**
 * Save  조건 check
 * @param 
 */
function checkSave(){

    var checkedRow = app.lookup("grd1").getCheckRowIndices();
    var dsList = app.lookup("dsList");

    //입소내역 check
    checkedRow.forEach(function(idx){
        if (ValueUtil.isNull(dsList.getValue(idx, "CASE_BGNG_YMD"))) {
            util.Msg.alert(app, "WRN-M001", "사례관리번호", function() {}, "경고");
            return false;
        }
    });
    
    return true;
    
}

/**
 * CRUD 세팅
 * @param psType : READ, UPDATE
 */
function setDtlCrud(psType){
    
    if(psType == "READ"){
        
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlSave2", "btnDtlCancel"]);
        util.Control.setVisible(app, true, ["btnList", "btnDtlRevise"]);
        util.Control.setReadOnly(app, true, "grpData");
    
    }else if(psType == "UPDATE"){
        
        util.Control.setVisible(app, true, ["btnDtlSave2", "btnDtlCancel"]);
        util.Control.setVisible(app, false, "btnDtlRevise");
        util.Control.setReadOnly(app, false, ["grpData", "grpCont4"]);
        util.Control.setReadOnly(app, true, ["grpCont1"]);
        //20230719 이승재 - 이명상 이사님 요청 : 수정 시 입소내역추가, 입소내역 삭제도 되도록 수정
        util.Control.setReadOnly(app, false, ["grpCont3"]);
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
                
                app.lookup("dmRenu").setValue("CRTF_SE_CD", "04");
                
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
            dsDetailInfo.setValue(0, "CASE_MNG_NO", voReturnVal["CASE_MNG_NO"]); //사례관리번호
            dsDetailInfo.setValue(0, "CASE_MNG_ODRNO", voReturnVal["CASE_MNG_ODRNO"]); //사례관리차수
            dsDetailInfo.setValue(0, "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]); //대상자번호
            dsDetailInfo.setValue(0, "INDV_IDNTFC_NO", voReturnVal["INDV_IDNTFC_NO"]); //개인식별번호
            dsDetailInfo.setValue(0, "TRPR_NM_ENCPT", voReturnVal["TRPR_NM"]); //성명
            dsDetailInfo.setValue(0, "TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]); //생년월일
            dsDetailInfo.setValue(0, "SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]); //성별
            if(voReturnVal["ZIP"] != null && voReturnVal["ZIP"] != '')
                dsDetailInfo.setValue(0, "ZIP", voReturnVal["ZIP"]); //우편번호
            if(voReturnVal["PST_ADDR"] != null && voReturnVal["PST_ADDR"] != '')
                dsDetailInfo.setValue(0, "PST_ADDR", voReturnVal["PST_ADDR"]); //우편주소
            if(voReturnVal["DADDR"] != null && voReturnVal["DADDR"] != '')
                dsDetailInfo.setValue(0, "DADDR", voReturnVal["DADDR"]); //상세주소
            dsDetailInfo.setValue(0, "RCPT_INST_NO", voReturnVal["RCPT_INST_NO"]); //접수기관번호
            dsDetailInfo.setValue(0, "RRNO_ENCPT", voReturnVal["RRNO"]); //주민등록번호
//            dsDetailInfo.setValue(0, "TRPR_TELNO", voReturnVal["TRPR_TELNO"]); //전화번호
            dsDetailInfo.setValue(0, "TRPR_TELNO", voReturnVal["MBL_TELNO"]); //전화번호
            util.Control.redraw(app, "grpData");
        }
        
        if (dsDetailInfo.getValue(0, "TRPR_INFO_NO") != null) {
            
            doCreateList();
        }
        //20230717 추후 chk_cd때문에 에러나 혼동이 생긴다면 chk_cd를 하나 추가해서 사례실행 이후인 대상자만 출력되도록 변경해야함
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
    
    var checkedRow = app.lookup("grd1").getCheckRowIndices();
    var dsList = app.lookup("dsList");
    var dsDetailInfo = app.lookup("dsDetailInfo");
    var dmRenu = app.lookup("dmRenu");
        
    if (ValueUtil.isNull(app.lookup("sipb6").value)) {
        
        util.Msg.alert(app, "WRN-M001", "대상자 선택", function() {}, "경고");
        
    } else if (checkedRow.length == 0) {
        
        util.Msg.alert(app, "WRN-M001", "입소내역 선택", function() {}, "경고");
        
    } else if (ValueUtil.isNull(app.lookup("ipb1").value)) {
        
        util.Msg.alert(app, "WRN-M001", "사용용도", function() {}, "경고");
        
    } else if (ValueUtil.isNull(app.lookup("ipb2").value)) {
        
        util.Msg.alert(app, "WRN-M001", "제출처", function() {}, "경고");
        
    } else {

        //입력항목 check
        if (!checkSave()) return false;
        
        //저장서브미션
        util.Msg.confirm(app, "CRM-M001", "", function() {
            
            dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            checkedRow.forEach(function(idx) {
                dsList.setValue(idx, "CRTF_ISSU_MNG_NO", dmRenu.getValue("CRTF_ISSU_MNG_NO"));
                dsList.setValue(idx, "TRPR_INFO_NO", dsDetailInfo.getValue(0, "TRPR_INFO_NO"));
                dsList.setValue(idx, "TRPR_REAL_RESDNC_ADDR", dsDetailInfo.getValue(0, "ADDR"));
                dsList.setValue(idx, "INST_NO", dmRenu.getValue("INST_NO"));
                
                dsList.setValue(idx, "CRTF_SE_CD", dmRenu.getValue("CRTF_SE_CD"));
                dsList.setValue(idx, "USE_FSBTY_NM", app.lookup("ipb1").value); //사용용도
                dsList.setValue(idx, "RCPDSK_NM", app.lookup("ipb2").value);  //제출처
                dsList.setRowState(idx, cpr.data.tabledata.RowState.INSERTED);
                
                console.log(JSON.stringify(dsList.getRowData(idx)));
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
    voDmRenu.setValue('NM_DECPT', app.lookup('dsDetailInfo').getValue(0, "TRPR_NM_ENCPT"));
    voDmRenu.setValue('TRPR_TELNO', app.lookup('dsDetailInfo').getValue(0, "TRPR_TELNO"));
    voDmRenu.setValue('RRNO_ENCPT', app.lookup('opt11').text);
    voDmRenu.setValue('OFFCS_INST_NO', app.lookup('dsList').getValue(0, "INST_NO"));
    var initValue = voDmRenu.getDatas();
    
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function(){
        
    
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
 * "저장" 버튼(btnDtlSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSave2Click(e){
    var btnDtlSave2 = e.control;
    doUpdate();
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpbOldCaseNoValueChange(e){
    var ipbOldCaseNo = e.control;

    var rowIndex = app.lookup("grd1").getSelectedRowIndex();
    var dsAsisSysHstrList = app.lookup("dsAsisSysHstrList");
    var dsList = app.lookup("dsList");

//(구) 시스템이력 데이터 대용 테스트를 위해
//    dsList.setValue(rowIndex, "SHELTR_NM", "테스트 쉼터");
//    dsList.setValue(rowIndex, "CASE_BGNG_YMD", "20220801");
//    dsList.setValue(rowIndex, "CASE_TRMN_YMD", "20221231");
//    var rtnVal = getEntrncPrd("20220801", "20221231");
//        
//    dsList.setValue(rowIndex, "ENTSC_PRD_YR", rtnVal["PRD_YR"]);
//    dsList.setValue(rowIndex, "ENTSC_PRD_MM", rtnVal["PRD_MM"]);
//    dsList.setValue(rowIndex, "ENTSC_PRD_DD", rtnVal["PRD_DD"]);
//
//    return true;
    
    var findRow = dsAsisSysHstrList.findFirstRow("ORGNL_CASE_MNG_NO == '" + ipbOldCaseNo.value + "'");
    
    if (ValueUtil.isNull(findRow)) {
        util.Msg.alert(app, "사례번호가 없습니다.", "사례번호", function() {}, "경고");
        dsList.setValue(rowIndex, "SHELTR_NM", "");
        dsList.setValue(rowIndex, "CASE_BGNG_YMD", "");
        dsList.setValue(rowIndex, "CASE_TRMN_YMD", "");
    } else {
        dsList.setValue(rowIndex, "CRTF_ISSU_MNG_NO", dsList.getValue(0, "CRTF_ISSU_MNG_NO"));
        dsList.setValue(rowIndex, "SHELTR_NM", findRow.getValue("DSCSN_INST_NM"));
        dsList.setValue(rowIndex, "CASE_BGNG_YMD", findRow.getValue("CASE_BGNG_YMD"));
        dsList.setValue(rowIndex, "CASE_TRMN_YMD", findRow.getValue("CASE_END_YMD"));
        dsList.setValue(rowIndex, "CASE_MNG_NO", findRow.getValue("ORGNL_CASE_MNG_NO"));
        var rtnVal = getEntrncPrd(findRow.getValue("CASE_BGNG_YMD"), findRow.getValue("CASE_END_YMD"));
        
        dsList.setValue(rowIndex, "ENTSC_PRD_YR", rtnVal["PRD_YR"]);
        dsList.setValue(rowIndex, "ENTSC_PRD_MM", rtnVal["PRD_MM"]);
        dsList.setValue(rowIndex, "ENTSC_PRD_DD", rtnVal["PRD_DD"]);
    }
    
    util.Control.redraw(app, "grpData");
    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(e){
    var comGridBtn = e.control;

    var rowIndex = app.lookup("grd1").getSelectedRowIndex();

    app.lookup("grd1").setCheckRowIndex(rowIndex, true);
    app.lookup("grd1").setCheckColumnEnabled(rowIndex, false);
    
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtnBeforeDelete(e){
    var comGridBtn = e.control;

    var rowIndex = app.lookup("grd1").getSelectedRowIndex();
    var dsList = app.lookup("dsList");
    
    if (!ValueUtil.isNull(dsList.getValue(rowIndex, "CASE_MNG_NO"))) {
        util.Msg.alert(app, "삭제 할 수 없는 데이터 입니다.");
        return false;
    }
    
}
