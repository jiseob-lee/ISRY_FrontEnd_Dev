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
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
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
            util.Submit.send(app, "subSggList", function(pbSuccess) {
                if (pbSuccess) {
                    app.lookup("dsOrgRegionSgg").copyToDataSet(app.lookup("dsOrgRegionSgg2"));
                    app.lookup("dmListParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
                    app.lookup("dsOrgRegionSgg").setFilter("CTPV_SE_CD == ' '");
                    
                    var dsOrgType = app.lookup("dsOrgType");
                    var index2 = dsOrgType.findFirstRow("CMMNS_CD_VALUE == '2'").getIndex();
                    var index3 = dsOrgType.findFirstRow("CMMNS_CD_VALUE == '3'").getIndex();
                    
                    dsOrgType.deleteRow(index2);
                    dsOrgType.deleteRow(index3);
                    dsOrgType.commit();
                    util.Control.redraw(app, "grpSearch");
                    
                    var voInitValue = app.getHostProperty("initValue");
                    var instNoCn = voInitValue.INST_NO_CN;
                    if(!ValueUtil.isNull(instNoCn)){
                        app.lookup("dmInstNoCn").setValue("INST_NO_CN", instNoCn);
                        util.Submit.send(app, "subSelectOrgList", function(pbSuccess) {
                            if (pbSuccess) {
                                
                            }
                        });
                    }
                }
            });        
        }
    });

}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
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
    
    var dsAddress = app.lookup("dsOrganization");
    
    //console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsAddress2 = app.lookup("dsAddress2");
    var selectedRows = dsAddress2.getRowDataRanged();
    
    for (var i = 0; i < sels.length; i++) {
        var rowData = dsAddress.getRowData(sels[i]);
        var exists = false;
        for (var j = 0; j < selectedRows.length; j++) {
            if (rowData["INST_NO"] == selectedRows[j]["INST_NO"]) {
                exists = true;
                break;
            }
        }
        
        if (!exists) {
            dsAddress2.addRowData(rowData);
        }
    }
    
    dsAddress2.commit();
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
    var dsAddress2 = app.lookup("dsAddress2");
    
    //console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    for (var i = 0; i < sels.length; i++) {
        dsAddress2.deleteRow(sels[i]);
    }
    
    dsAddress2.commit();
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
    
    var dsAddress2 = app.lookup("dsAddress2")
    
    //var rows = dsAddress2.getRowDataRanged();
    
    //var result = [];
    
    //for (var i=0; i < rows.length; i++) {
    
    //var data = rows[i]["USER_ID"] + "|" + rows[i]["FLNM_ENCPT"] + "|" + rows[i]["SXDC_SE_CD"] + "|" + rows[i]["MBL_TELNO_ENCPT"] + "|" + rows[i]["EML_ADDR_ENCPT"] 
    //+ "|" + rows[i]["MSNGR_ID_ENCPT"] + "|" + rows[i]["UNT_SYSTEM"] + "|" + rows[i]["orgName"] + "|" + rows[i]["INST_NO"] + "|" + rows[i]["MEMBER_NO"];
    
    //var data = rows[i]["USER_ID"] + "|" + rows[i]["MEMBER_NO"] + "|" + rows[i]["MEMBER_TYPE"] + "|" + rows[i]["UNT_TASKWK_SE_CD"] + "|"  
    //+ rows[i]["FLNM_ENCPT"] + "|" + rows[i]["BRTH_YMD"] + "|" + rows[i]["SXDC_SE_CD"] + "|" + rows[i]["WRD_TELNO"] + "|" + rows[i]["MBL_TELNO_ENCPT"] + "|" 
    //+ rows[i]["EML_ADDR_ENCPT"] + "|" + rows[i]["SNS_SE_CD"] + "|" + rows[i]["MSNGR_ID_ENCPT"] + "|" + rows[i]["QLFC_INFO_MNG_NO"] + "|" 
    //+ rows[i]["NCKN_NM"] + "|" + rows[i]["ATFINO"] + "|" + rows[i]["CNSLTNT_USE_VCATN_DAYCNT"] + "|" + rows[i]["CNSLTNT_USE_PSBLTY_YRYC_DAYCNT"] + "|" 
    //+ rows[i]["TASKWK_TYPE_INST_NO"] + "|" + rows[i]["SRASH_WRT_YN"] + "|" + rows[i]["SRASH_WRT_BGNG_YMD"] + "|" + rows[i]["SRASH_WRT_END_YMD"] + "|" 
    //+ rows[i]["DSCSN_PRFMNC_HSTR_BGNG_YMD"] + "|" + rows[i]["DSCSN_PRFMNC_HSTR_END_YMD"] + "|" + rows[i]["VCATN_DAYCNT"] + "|" 
    //+ rows[i]["ERP_EMPLA_NO"] + "|" + rows[i]["INST_NO"] + "|" + rows[i]["orgName"] + "|" + rows[i]["DEPT_CD"] + "|" + rows[i]["JBPS_NM"] + "|" 
    //+ rows[i]["ISTDR_YN"] + "|" + rows[i]["JNCMP_YMD"] + "|" + rows[i]["RETIRE_YMD"] + "|" + rows[i]["FRST_RGTR_ID"] + "|" + rows[i]["FRST_REG_DT"] + "|" 
    //+ rows[i]["LAST_MDFR_ID"] + "|" + rows[i]["LAST_MDFCN_DT"];
    
    //result.push(data); 
    //}
    
    //app.getHost().returnValue = result.join("^");
    
    if(app.lookup("grd2").getRowCount() <= 0){
        
        var psMsgId = '선택한 기관이 없습니다';
        util.Msg.alert(app, psMsgId);
    }else {
        //app.getHost().returnValue = dsAddress2;
        var instNos = "";
        var instNms = "";
        for(var i = 0; i < dsAddress2.getRowCount(); i++){
            var nInstNo = dsAddress2.getValue(i, "INST_NO");
            var sInstNm = dsAddress2.getValue(i, "INST_NM");
            if(ValueUtil.isNull(instNos)){
                instNos = nInstNo;
                instNms = sInstNm;
            } else {
                instNos = instNos + "," + nInstNo;
                instNms = instNms + "," + sInstNm;
            }
        }
        var dmRtn = app.lookup("dmRtn");
        dmRtn.setValue("INST_NOS", instNos);
        dmRtn.setValue("INST_NMS", instNms);
        
        app.getHost().returnValue = dmRtn;
        app.close();
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    var dmSearch = app.lookup("dmListParam");
    dmSearch.setValue("orgName", "");
    dmSearch.setValue("CTPV_SE_CD", "");
    dmSearch.setValue("MULTI_ORG_TYPE", "");
    dmSearch.setValue("rgnCd", "");
    
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb4 = app.lookup("cmb4").value;
    app.lookup("cmb6").value = "";
    if(!ValueUtil.isNull(cmb4)){
        app.lookup("dsOrgRegionSgg").setFilter("CTPV_SE_CD == '" + cmb4 + "'");
    } else {
        app.lookup("dsOrgRegionSgg").setFilter("CTPV_SE_CD == ' '");
    }
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
