/************************************************
 * @파일명 : crdlsCrftMng.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 8. 12. 오후 4:47:28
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
function doCreateList(psStatus) {
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            var dsList = app.lookup("dsList");
            
            for (var i = 0; i < dsList.getRowCount(); i++) {
                dsList.setValue(i, "TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));
                dsList.setValue(i, "CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
                dsList.setValue(i, "TRPR_REAL_RESDNC_ADDR", app.lookup("dsDetailInfo").getValue(0, "ADDR"));
                dsList.setValue(i, "CASE_MNG_NO", app.lookup("dsDetailInfo").getValue(0, "CASE_MNG_NO"));
                dsList.setValue(i, "CASE_MNG_ODRNO", app.lookup("dsDetailInfo").getValue(0, "CASE_MNG_ODRNO"));
            }
            
            dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            if (dsList.getValue(0, "IDNTY_RESULT_SE_CD") == "01") {
                app.lookup("cbx1").value = true;
                app.lookup("cbx2").value = false;
                app.lookup("cbx3").value = false;
                app.lookup("cbx4").value = false;
            } else if (dsList.getValue(0, "IDNTY_RESULT_SE_CD") == "02") {
                app.lookup("cbx1").value = false;
                app.lookup("cbx2").value = true;
                app.lookup("cbx3").value = false;
                app.lookup("cbx4").value = false;
            } else if (dsList.getValue(0, "IDNTY_RESULT_SE_CD") == "03") {
                app.lookup("cbx1").value = false;
                app.lookup("cbx2").value = false;
                app.lookup("cbx3").value = true;
                app.lookup("cbx4").value = false;
            } else if (dsList.getValue(0, "IDNTY_RESULT_SE_CD") == "04") {
                app.lookup("cbx1").value = false;
                app.lookup("cbx2").value = false;
                app.lookup("cbx3").value = false;
                app.lookup("cbx4").value = true;
            } else {
                app.lookup("cbx1").value = false;
                app.lookup("cbx2").value = false;
                app.lookup("cbx3").value = false;
                app.lookup("cbx4").value = false;
            }
            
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

// 리스트목록 및 저장시 상세화면 호출
function selectDtlList(psStatus) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmRenu");
    
    voDsList.setValue(0, "TRPR_INFO_NO", app.lookup("dsDetailInfo").getValue(0, "TRPR_INFO_NO"));
    var voInitValue = app.getHostProperty("initValue");
    
    voDmDtlParam.clear();
    
    voDmDtlParam.setValue("CRTF_ISSU_MNG_NO", voInitValue["CRTF_ISSU_MNG_NO"]);
    voDmDtlParam.setValue("CRTF_SE_CD", voInitValue["CRTF_SE_CD"]);
    
    app.lookup("grp2").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    app.lookup("grp4").setBindContext(new cpr.bind.DataRowContext(voDsList, 0));
    
    // 리스트에서 상세조회시
    doRedraw();
    
}

//상세조회 서브미션
function doRedraw(psStatus) {
    util.Submit.send(app, "subRedraw", function(pbSuccess) {
        if (pbSuccess) {
            var dsDetail = app.lookup("dsDetailInfo");
            var voDsList = app.lookup("dsList");
            
            
            if (voDsList.getValue(0, "IDNTY_RESULT_SE_CD") == "01") {
                app.lookup("cbx1").value = true;
                app.lookup("cbx2").value = false;
            } else if (voDsList.getValue(0, "IDNTY_RESULT_SE_CD") == "02") {
                app.lookup("cbx1").value = false;
                app.lookup("cbx2").value = true;
            } else {
                app.lookup("cbx1").value = false;
                app.lookup("cbx2").value = false;
            }
            
            console.log("fwefew : " + JSON.stringify(dsDetail.getRowDataRanged()));
            util.Control.setVisible(app, false, "btnDtlSave");
            util.Control.setVisible(app, true, "btnList");
            util.Control.setReadOnly(app, true, "grpData");
            app.lookup("grd1").deleteColumn(0);
            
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
        
        // 그리드 체크박스 visible = false
        var voGridChekcbox = app.lookup("grd1");
        //        voGridChekcbox.columnVisible(1, false);
        voGridChekcbox.setCheckColumnEnabledForAllRows(false);
        // 리스트에서의 상세조회 화면 호출
        selectDtlList();
    } else {
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                app.lookup("grp2").setBindContext(new cpr.bind.DataRowContext(app.lookup("dsDetailInfo"), 0));
                //            app.lookup("dmRenu").setValue("CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
                app.lookup("dmRenu").setValue("CRTF_SE_CD", "11");
                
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
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop", "사례대상자 정보 조회", 1280, 600, function(e) {
        
        var dialog = e.control;
        /**
         * @type cpr.data.RowConfigInfo
         */
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            //리턴값 설정
            dsDetailInfo.setValue(0, "TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]); //대상자번호
            dsDetailInfo.setValue(0, "INDV_IDNTFC_NO", voReturnVal["INDV_IDNTFC_NO"]); //개인식별번호
            dsDetailInfo.setValue(0, "TRPR_NM_ENCPT", voReturnVal["TRPR_NM"]); //성명
            dsDetailInfo.setValue(0, "TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]); //생년월일
            if(voReturnVal["ZIP"] != null && voReturnVal["ZIP"] != '')
                dsDetailInfo.setValue(0, "ZIP", voReturnVal["ZIP"]); //우편번호
            if(voReturnVal["PST_ADDR"] != null && voReturnVal["PST_ADDR"] != '')
                dsDetailInfo.setValue(0, "PST_ADDR", voReturnVal["PST_ADDR"]); //우편주소
            if(voReturnVal["DADDR"] != null && voReturnVal["DADDR"] != '')
                dsDetailInfo.setValue(0, "DADDR", voReturnVal["DADDR"]); //상세주소
            dsDetailInfo.setValue(0, "RCPT_INST_NO", voReturnVal["RCPT_INST_NO"]); //접수기관번호
            dsDetailInfo.setValue(0, "TRPR_TELNO", voReturnVal["TRPR_TELNO"]); //대상자전화번호
            dsDetailInfo.setValue(0, "MBL_TELNO", voReturnVal["MBL_TELNO"]); //휴대전화번호
            dsDetailInfo.setValue(0, "CASE_MNG_NO", voReturnVal["CASE_MNG_NO"]); //사례관리번호
            dsDetailInfo.setValue(0, "CASE_MNG_ODRNO", voReturnVal["CASE_MNG_ODRNO"]); //사례관리차수
            
            
            //성별구분 코드에 따른 화면 출력값 변경
            if (voReturnVal["SXDC_SE_CD"] != null) {
                dsDetailInfo.setValue(0, "SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]); //성별구분코드
                
                switch (voReturnVal["SXDC_SE_CD"]) {
                    case "F":
                        dsDetailInfo.setValue(0, "SXDC_SE_CD", "여성");
                        break;
                    case "M":
                        dsDetailInfo.setValue(0, "SXDC_SE_CD", "남성");
                        break;
                    case "X":
                        dsDetailInfo.setValue(0, "SXDC_SE_CD", "미확인");
                        break;
                        
                }
            }
            util.Control.redraw(app, "grpData");
        }
//        if (dsDetailInfo.getValue(0, "CASE_MNG_NO") != null) {
            doCreateList();
//        }
    }, {
        CHK_CD: "6",
        TRPR_NM: app.lookup("sipb6").value
        , CRTF_CODE: "Y"
    });
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e) {
    var btnDtlClose = e.control;
    app.close();
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e) {
    var btnDtlSave = e.control;
    var checkedRow = app.lookup("grd1").getCheckRowIndices();
    var dsList = app.lookup("dsList");
    var dmRenu = app.lookup("dmRenu");
    
    dsList.setValue(0, "CRTF_ISSU_MNG_NO", app.lookup("dmRenu").getValue("CRTF_ISSU_MNG_NO"));
    dsList.setValue(0, "TRPR_REAL_RESDNC_ADDR", app.lookup("dsDetailInfo").getValue(0, "ADDR"));
    
    //증명서코드
    dsList.setValue(0, "CRTF_SE_CD", app.lookup("dmRenu").getValue("CRTF_SE_CD"));
    
    if (ValueUtil.isNull(app.lookup("sipb6").value)) {
        
        util.Msg.alert(app, "WRN-M001", "대상자 선택", function() {}, "경고");
        
    } else if (checkedRow.length == 0) {
        
        util.Msg.alert(app, "WRN-M001", "지원내역 선택", function() {}, "경고");
        
    } else if (ValueUtil.isNull(app.lookup("ipb1").value)) {
        
        util.Msg.alert(app, "WRN-M001", "사용용도", function() {}, "경고");
        
    } else if (ValueUtil.isNull(app.lookup("ipb2").value)) {
        
        util.Msg.alert(app, "WRN-M001", "제출처", function() {}, "경고");
        
    } else {
        
        //저장서브미션
        util.Msg.confirm(app, "CRM-M001", "", function() {
            dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            
            checkedRow.forEach(function(idx) {
                dsList.setRowState(idx, cpr.data.tabledata.RowState.INSERTED);
                dsList.setValue(idx, "CRTF_SE_CD", dmRenu.getValue("CRTF_SE_CD"));
                dsList.setValue(idx, "USE_FSBTY_NM", app.lookup("ipb1").value);
                dsList.setValue(idx, "RCPDSK_NM", app.lookup("ipb2").value);
                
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
    voDmRenu.setValue('TRPR_TELNO', app.lookup('dsList').getValue(0, "MBL_TELNO"));
    voDmRenu.setValue('OFFCS_INST_NO', app.lookup('dsList').getValue(0, "INST_NO"));
    var initValue = voDmRenu.getDatas();
    
    util.Dialog.open(app, "app/itgcms/crtfmng/crtfissu/clipReportPop", "증명서 출력", 940, 760, function() {
        
    }, initValue);
    
}