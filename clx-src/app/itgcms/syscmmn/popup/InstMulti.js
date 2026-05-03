/************************************************
 * @파일명 : AddressMulti.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 5. 18. 오후 2:58:18
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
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
function doList(psStatus) {
    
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
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            //console.log("gender : " ,app.lookup("dsGender").getRowDataRanged())
        }
        
        util.Submit.send(app, "subSsgLoad", function(pbSuccess) {
            if(pbSuccess) {
                
                app.lookup("cmb_CTPV_CD").selectItem(0);
                app.lookup("cmb_CTPV_NM").selectItem(0);
//                app.lookup("cmb_STTY_EMD_NM").selectItem(0); 

//                var newSelect = app.lookup("cmb_CTPV_NM").value;
//                sggSelect(newSelect);
            }
            
            console.log(app.lookup("dsCptvCodeList").getRowDataRanged());            
        });        
    });
    
    var voInitValue = app.getHostProperty("initValue");
    if (voInitValue) {
        
        //util.Control.redraw(app, paCtlId);
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    
    var dmListParam = app.lookup("dmListParam");
    if (
        (dmListParam.getValue("orgType") == null || dmListParam.getValue("orgType") == "") &&
        (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
        (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
    ) {
        util.Msg.alert(app, "기관유형 또는 단위시스템을 선택 후 조회 바랍니다.");
        return;
    }
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            // 그리드 타이틀 건수 추가
            var rowCnt = app.lookup("dmPage").getValue("totalCount");
            app.lookup("comGridTitle1").rowCount = rowCnt;
            util.Control.redraw(app, "grpData");
            
        }
    });
    
}

/*
 * "위에서 추가" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e) {
    var btnAdd2 = e.control;
    
    var grd1 = app.lookup("grd1");
    var sels = grd1.getCheckRowIndices();
    
    //var dsAddress = app.lookup("dsAddress");
    var dsOrganization = app.lookup("dsOrganization");
    
    //console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    //var dsAddress2 = app.lookup("dsAddress2");
    //var selectedRows = dsAddress2.getRowDataRanged();
    
    var dsOrganization2 = app.lookup("dsOrganization2");
    var selectedRows = dsOrganization2.getRowDataRanged();
    
    for (var i = 0; i < sels.length; i++) {
        var rowData = dsOrganization.getRowData(sels[i]);
        var exists = false;
        for (var j = 0; j < selectedRows.length; j++) {
            //if (rowData["MEMBER_NO"] == selectedRows[j]["MEMBER_NO"]) {
            if (rowData["INST_NO"] == selectedRows[j]["INST_NO"]) {
                exists = true;
                break;
            }
        }
        
        if (!exists) {
            //dsAddress2.addRowData(rowData);
            dsOrganization2.addRowData(rowData);
        }
    }
    
    /* 선택한 목록 갱신 요청사항에 따른 추가 Taesoo Song 2023.04.14 */
    app.lookup("comFormTitle2").title = "선택한 목록 [ " + dsOrganization2.getRowCount() + "건 ]";
    app.lookup("grp11").redraw();    
    //dsAddress2.commit();
    dsOrganization2.commit();
}

/*
 * "아래에서 삭제" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e) {
    var btnAdd3 = e.control;
    
    var grd2 = app.lookup("grd2");
    var sels = grd2.getCheckRowIndices();
    
    //var dsAddress = app.lookup("dsAddress");
    
    //var dsAddress2 = app.lookup("dsAddress2");
    
    var dsOrganization2 = app.lookup("dsOrganization2");
    
    //console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    for (var i = 0; i < sels.length; i++) {
        //dsAddress2.deleteRow(sels[i]);
        dsOrganization2.deleteRow(sels[i]);
    }
    
    //dsAddress2.commit();
    dsOrganization2.commit();
    
    /* 선택한 목록 갱신 요청사항에 따른 추가 Taesoo Song 2023.04.14 */
    app.lookup("comFormTitle2").title = "선택한 목록 [ " + dsOrganization2.getRowCount() + "건 ]";
    app.lookup("grp11").redraw();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    //var dsAddress2 = app.lookup("dsAddress2")
    
    var dsOrganization2 = app.lookup("dsOrganization2");
    
    //var rows = dsAddress2.getRowDataRanged();
    
    //var result = [];
    
    //for (var i=0; i < rows.length; i++) {
    
    //var data = rows[i]["USER_ID"] + "|" + rows[i]["FLNM_ENCPT"] + "|" + rows[i]["SXDC_SE_CD"] + "|" + rows[i]["MBL_TELNO_ENCPT"] + "|" + rows[i]["EML_ADDR_ENCPT"] 
    //+ "|" + rows[i]["MSNGR_ID_ENCPT"] + "|" + rows[i]["UNT_SYSTEM"] + "|" + rows[i]["INST_NM"] + "|" + rows[i]["INST_NO"] + "|" + rows[i]["MEMBER_NO"];
    
    //var data = rows[i]["USER_ID"] + "|" + rows[i]["MEMBER_NO"] + "|" + rows[i]["MEMBER_TYPE"] + "|" + rows[i]["UNT_TASKWK_SE_CD"] + "|"  
    //+ rows[i]["FLNM_ENCPT"] + "|" + rows[i]["BRTH_YMD"] + "|" + rows[i]["SXDC_SE_CD"] + "|" + rows[i]["WRD_TELNO"] + "|" + rows[i]["MBL_TELNO_ENCPT"] + "|" 
    //+ rows[i]["EML_ADDR_ENCPT"] + "|" + rows[i]["SNS_SE_CD"] + "|" + rows[i]["MSNGR_ID_ENCPT"] + "|" + rows[i]["QLFC_INFO_MNG_NO"] + "|" 
    //+ rows[i]["NCKN_NM"] + "|" + rows[i]["ATFINO"] + "|" + rows[i]["CNSLTNT_USE_VCATN_DAYCNT"] + "|" + rows[i]["CNSLTNT_USE_PSBLTY_YRYC_DAYCNT"] + "|" 
    //+ rows[i]["TASKWK_TYPE_INST_NO"] + "|" + rows[i]["SRASH_WRT_YN"] + "|" + rows[i]["SRASH_WRT_BGNG_YMD"] + "|" + rows[i]["SRASH_WRT_END_YMD"] + "|" 
    //+ rows[i]["DSCSN_PRFMNC_HSTR_BGNG_YMD"] + "|" + rows[i]["DSCSN_PRFMNC_HSTR_END_YMD"] + "|" + rows[i]["VCATN_DAYCNT"] + "|" 
    //+ rows[i]["ERP_EMPLA_NO"] + "|" + rows[i]["INST_NO"] + "|" + rows[i]["INST_NM"] + "|" + rows[i]["DEPT_CD"] + "|" + rows[i]["JBPS_NM"] + "|" 
    //+ rows[i]["ISTDR_YN"] + "|" + rows[i]["JNCMP_YMD"] + "|" + rows[i]["RETIRE_YMD"] + "|" + rows[i]["FRST_RGTR_ID"] + "|" + rows[i]["FRST_REG_DT"] + "|" 
    //+ rows[i]["LAST_MDFR_ID"] + "|" + rows[i]["LAST_MDFCN_DT"];
    
    //result.push(data); 
    //}
    
    //app.getHost().returnValue = result.join("^");
    //app.getHost().returnValue = dsAddress2;
    app.getHost().returnValue = dsOrganization2;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("orgType", "");
    dmListParam.setValue("unitSystem", "");
    dmListParam.setValue("orgName", "");
    dmListParam.setValue("engCtpvNm", "");
    dmListParam.setValue("rgnCd", "");
    app.lookup("cmb_CTPV_CD").value = '';
    app.lookup("cmb_CTPV_NM").value = '';
    
    app.lookup("dsOrganization").clear();
    app.lookup("dsOrganization2").clear();
    
    util.Control.redraw(app, ["grpSearch"]);
}


/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");

        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_CDSelectionChange(e){
    var cmb_CTPV_CD = e.control;
    
    var newSelect = e.newSelection;    

    var newVal = newSelect[0].value;
    var newLbl = newSelect[0].label;
    
    app.lookup("dmListParam").setValue("engCtpvNm", '');  
    app.lookup("dmListParam").setValue("rgnCd", '');       
    
    if(newVal != '' && newVal != null){
        
        var dsCptvCodeList = app.lookup("dsCptvCodeList");
        for(var i = 0; i <dsCptvCodeList.getRowCount(); i++){
            if(newVal == dsCptvCodeList.getValue(i, "SGG_CD").toString()){
                app.lookup("dmListParam").setValue("engCtpvNm", dsCptvCodeList.getValue(i, "ENG_CTPV_NM"));
                break;           
            }
        }
        
        app.lookup("dmSearch").setValue("CTPV_NM", newLbl);
        app.lookup("dmSearch").setValue("SGG_CD" , newVal);    
        app.lookup("dmSearch").setValue("SGG_NM" , "");
        
        app.lookup("dsSggCodeList").clear();    /* 시군구데이터셋초기화*/
        app.lookup("dsEmdCodeList").clear();    /* 읍면동데이터셋초기화*/
        
        if(newVal == "36000"){
            app.lookup("subSsgLoad").action = '/isry/itgcm/bizcmmns/cmmns/selectDongInqOnLoad.do';
            app.lookup("cmb_CTPV_NM").enabled = false;
        }else{
            app.lookup("subSsgLoad").action = '/isry/itgcm/bizcmmns/cmmns/selectSsgInqOnLoad.do';
            app.lookup("cmb_CTPV_NM").enabled = true;
        }
        
        util.Submit.send(app, "subSsgLoad", function(pbSuccess) {
            if(pbSuccess) {
                app.lookup("cmb_CTPV_NM").selectItem(0); 
            }            
        });         
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_NMSelectionChange(e){
    var cmb_CTPV_NM = e.control;
    
    var newSelect = e.newSelection;    

    var newVal = newSelect[0].value;
    var newLbl = newSelect[0].label;
    
    app.lookup("dmListParam").setValue("rgnCd", '');    
    
    if(newVal != null && newVal != ''){
        
        app.lookup("dmListParam").setValue("rgnCd", newVal);
//        app.lookup("subSsgLoad").action = '/isry/itgcm/bizcmmns/cmmns/selectDongInqOnLoad.do';
//        
//        util.Submit.send(app, "subSsgLoad", function(pbSuccess) {
//            if(pbSuccess) {
//            }            
//        });    
    }
    util.Control.redraw(app, "grpSearch");        
}
