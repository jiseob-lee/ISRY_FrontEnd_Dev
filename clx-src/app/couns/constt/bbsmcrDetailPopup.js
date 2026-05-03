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
            if (app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_ETC_YN") == "Y") {
                app.lookup("ipb2").enabled = true;
            }else{
                app.lookup("ipb2").enabled = false;
            }
            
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
function doSave(psStatus){
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            if(psStatus = "DELETE"){
                app.close();
            }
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

    var voInitValue = app.getHostProperty("initValue");
    console.log("voInitValue : ", app.getHostProperty("initValue"));
    console.log("voInitValue : ", voInitValue);
    if(voInitValue){
        var selectedRowData = voInitValue;
        console.log("selectedRowData : ", selectedRowData);
        console.log("YC1388_YN : ", selectedRowData.YC1388_YN);
        app.lookup("dsList").addRow();
        app.lookup("dsList").setValue(0, "YC1388_YN", selectedRowData.YC1388_YN);    
        app.lookup("dsList").setValue(0, "MHW129_YN", selectedRowData.MHW129_YN);    
        app.lookup("dsList").setValue(0, "SUNFLO_CNTER_YN", selectedRowData.SUNFLO_CNTER_YN);    
        app.lookup("dsList").setValue(0, "PRSTT_DMGE_CSLC_YN", selectedRowData.PRSTT_DMGE_CSLC_YN);    
        app.lookup("dsList").setValue(0, "SUCDE_PREVNT_CNTER_YN", selectedRowData.SUCDE_PREVNT_CNTER_YN);    
        app.lookup("dsList").setValue(0, "SCHL_VIOLNC_SOS_SUGR_YN", selectedRowData.SCHL_VIOLNC_SOS_SUGR_YN);    
        app.lookup("dsList").setValue(0, "CHIL_PRTCTN_SPCLTY_INST_YN", selectedRowData.CHIL_PRTCTN_SPCLTY_INST_YN);    
        app.lookup("dsList").setValue(0, "HEALTH_HOUSEK_SPRT_CNTER_YN", selectedRowData.HEALTH_HOUSEK_SPRT_CNTER_YN);    
        app.lookup("dsList").setValue(0, "OFCDC_YN", selectedRowData.OFCDC_YN);    
        app.lookup("dsList").setValue(0, "ALTRV_SCHL_YN", selectedRowData.ALTRV_SCHL_YN);    
        app.lookup("dsList").setValue(0, "YNGBGS_LABOR_PRTCTN_CNTER_YN", selectedRowData.YNGBGS_LABOR_PRTCTN_CNTER_YN);    
        app.lookup("dsList").setValue(0, "ADDC_MNG_UNITY_SPRT_CNTER_YN", selectedRowData.ADDC_MNG_UNITY_SPRT_CNTER_YN);    
        app.lookup("dsList").setValue(0, "YNGBGS_SECU_CNTER_YN", selectedRowData.YNGBGS_SECU_CNTER_YN);    
        app.lookup("dsList").setValue(0, "SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN", selectedRowData.SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN);    
        app.lookup("dsList").setValue(0, "WH1366_YN", selectedRowData.WH1366_YN);    
        app.lookup("dsList").setValue(0, "SXVLC_CSLC_YN", selectedRowData.SXVLC_CSLC_YN);    
        app.lookup("dsList").setValue(0, "UNMRMT_FANSO_FTHOLD_INST_YN", selectedRowData.UNMRMT_FANSO_FTHOLD_INST_YN);    
        app.lookup("dsList").setValue(0, "MIND_HEALTH_WLFAR_CNTER_YN", selectedRowData.MIND_HEALTH_WLFAR_CNTER_YN);    
        app.lookup("dsList").setValue(0, "POLICE_CYBER_SEAD_YN", selectedRowData.POLICE_CYBER_SEAD_YN);    
        app.lookup("dsList").setValue(0, "HMVLN_CSLC_YN", selectedRowData.HMVLN_CSLC_YN);    
        app.lookup("dsList").setValue(0, "KOLEAI_YN", selectedRowData.KOLEAI_YN);    
        app.lookup("dsList").setValue(0, "YNGBGS_SPRT_CNTER_DREAM_YN", selectedRowData.YNGBGS_SPRT_CNTER_DREAM_YN);    
        app.lookup("dsList").setValue(0, "EMPLYA_CNTER_YN", selectedRowData.EMPLYA_CNTER_YN);    
        app.lookup("dsList").setValue(0, "YNGBGS_LABOR_INTRRT_CNTER_YN", selectedRowData.YNGBGS_LABOR_INTRRT_CNTER_YN);    
        app.lookup("dsList").setValue(0, "SMRE_CNTER_YN", selectedRowData.SMRE_CNTER_YN);    
        app.lookup("dsList").setValue(0, "ONST_SPRT_CNTER_YN", selectedRowData.ONST_SPRT_CNTER_YN);    
        app.lookup("dsList").setValue(0, "LILI_YN", selectedRowData.LILI_YN);    
        app.lookup("dsList").setValue(0, "ETC_SPCLTY_INST_ETC_YN", selectedRowData.ETC_SPCLTY_INST_ETC_YN);    
        app.lookup("dsList").setValue(0, "ETC_SPCLTY_INST_NM", selectedRowData.ETC_SPCLTY_INST_NM);
        util.Control.redraw(app, "grpData");
        //console.log("dsList.YC1388_YN : ", app.lookup("dsList").getValue(0, "YC1388_YN"));

        if (app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_ETC_YN") == "Y") {
            app.lookup("ipb2").enabled = true;
        }else{
            app.lookup("ipb2").enabled = false;
        }
    }
    

}
/*
 * "확인" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
//    app.getHost().returnValue = app.lookup("dsList");
    
    var dsList = app.lookup("dsList");

    console.log("DDD : ", app.lookup("dsList").getValue(0, "YC1388_YN"));
  //  alert("YC1388_YN 100 : "+app.lookup("dsList").getValue(0, "YC1388_YN"));
    
    app. close({
          YC1388_YN                                               : app.lookup("dsList").getValue(0, "YC1388_YN")
        , MHW129_YN                                               : app.lookup("dsList").getValue(0, "MHW129_YN")
        , SUNFLO_CNTER_YN                                         : app.lookup("dsList").getValue(0, "SUNFLO_CNTER_YN")
        , PRSTT_DMGE_CSLC_YN                                      : app.lookup("dsList").getValue(0, "PRSTT_DMGE_CSLC_YN")
        , SUCDE_PREVNT_CNTER_YN                                   : app.lookup("dsList").getValue(0, "SUCDE_PREVNT_CNTER_YN")
        , SCHL_VIOLNC_SOS_SUGR_YN                                 : app.lookup("dsList").getValue(0, "SCHL_VIOLNC_SOS_SUGR_YN")
        , CHIL_PRTCTN_SPCLTY_INST_YN                              : app.lookup("dsList").getValue(0, "CHIL_PRTCTN_SPCLTY_INST_YN")
        , HEALTH_HOUSEK_SPRT_CNTER_YN                             : app.lookup("dsList").getValue(0, "HEALTH_HOUSEK_SPRT_CNTER_YN")
        , OFCDC_YN                                                : app.lookup("dsList").getValue(0, "OFCDC_YN")
        , ALTRV_SCHL_YN                                           : app.lookup("dsList").getValue(0, "ALTRV_SCHL_YN")
        , YNGBGS_LABOR_PRTCTN_CNTER_YN                            : app.lookup("dsList").getValue(0, "YNGBGS_LABOR_PRTCTN_CNTER_YN")
        , ADDC_MNG_UNITY_SPRT_CNTER_YN                            : app.lookup("dsList").getValue(0, "ADDC_MNG_UNITY_SPRT_CNTER_YN")
        , YNGBGS_SECU_CNTER_YN                                    : app.lookup("dsList").getValue(0, "YNGBGS_SECU_CNTER_YN")
        , SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN      : app.lookup("dsList").getValue(0, "SAFETY_DREAMA_CHIL_FEMALE_DSPSN_POLC_SPRT_CNTER_YN")
        , WH1366_YN                                               : app.lookup("dsList").getValue(0, "WH1366_YN")
        , SXVLC_CSLC_YN                                           : app.lookup("dsList").getValue(0, "SXVLC_CSLC_YN")
        , UNMRMT_FANSO_FTHOLD_INST_YN                             : app.lookup("dsList").getValue(0, "UNMRMT_FANSO_FTHOLD_INST_YN")
        , MIND_HEALTH_WLFAR_CNTER_YN                              : app.lookup("dsList").getValue(0, "MIND_HEALTH_WLFAR_CNTER_YN")
        , POLICE_CYBER_SEAD_YN                                    : app.lookup("dsList").getValue(0, "POLICE_CYBER_SEAD_YN")
        , HMVLN_CSLC_YN                                           : app.lookup("dsList").getValue(0, "HMVLN_CSLC_YN")
        , KOLEAI_YN                                               : app.lookup("dsList").getValue(0, "KOLEAI_YN")
        , YNGBGS_SPRT_CNTER_DREAM_YN                              : app.lookup("dsList").getValue(0, "YNGBGS_SPRT_CNTER_DREAM_YN")
        , EMPLYA_CNTER_YN                                         : app.lookup("dsList").getValue(0, "EMPLYA_CNTER_YN")
        , YNGBGS_LABOR_INTRRT_CNTER_YN                            : app.lookup("dsList").getValue(0, "YNGBGS_LABOR_INTRRT_CNTER_YN")
        , SMRE_CNTER_YN                                           : app.lookup("dsList").getValue(0, "SMRE_CNTER_YN")
//        , ONST_SPRT_CNTER_YN                                      : app.lookup("dsList").getValue(0, "ONST_SPRT_CNTER_YN"                                 )
        , LILI_YN                                                 : app.lookup("dsList").getValue(0, "LILI_YN")
        , ETC_SPCLTY_INST_ETC_YN                                  : app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_ETC_YN")
        , ETC_SPCLTY_INST_NM                                      : app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_NM")
    });
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCbx25Click(e){    
    var cbx25 = e.control;
        
    // 클릭 이벤트여서 반대로 처리    
    if (app.lookup("dsList").getValue(0, "ETC_SPCLTY_INST_ETC_YN") == "Y") {
        app.lookup("ipb2").enabled  = false;
        app.lookup("ipb2").value    = "";
    }else{
        app.lookup("ipb2").enabled  = true;
    }
}
