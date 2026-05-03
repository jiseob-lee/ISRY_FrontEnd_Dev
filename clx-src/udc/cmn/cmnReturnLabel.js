/************************************************
 * cmnReturnLabel.js
 * Created at 2021. 12. 13. 오후 4:21:30.
 *
 * @author You Minsang
 ************************************************/

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function(){
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};


/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw(/* cpr.events.CUIEvent */ e){
    
    var vcCtrl = app.getAppProperty("ctrl");
    var vsReturnLabel = "";
    
    if(vcCtrl instanceof cpr.controls.RadioButton){
        /**@type cpr.controls.RadioButton*/
        var vcRadioBtn = vcCtrl;
        var vsSeltVal = vcRadioBtn.value;
       
        if(ValueUtil.isNull(vsSeltVal)) return;
        
        vsReturnLabel = vcRadioBtn.getItemByValue(vsSeltVal).label;
               
    } else if(vcCtrl instanceof cpr.controls.CheckBox){
         /**@type cpr.controls.CheckBox*/
        var vcChkBox = vcCtrl;
        var vsSeltVal = vcChkBox.value;
        
        if(vcChkBox.checked){
            vsReturnLabel = vcChkBox.text;
        }
        
    } else if(vcCtrl instanceof cpr.controls.CheckBoxGroup){
        /**@type cpr.controls.CheckBoxGroup*/
        var vcChkGrp  = vcCtrl;
        var vaSeltVals = vcChkGrp.values;       
        var vaSeltLabs = [];
        
        if(vaSeltVals.length < 1) return;
        
        vaSeltVals.forEach(function(each){          
        	vaSeltLabs.push(vcChkGrp.getItemByValue(each).label); 	
        });
        
        vsReturnLabel = vaSeltLabs.toString(); 
               
    } else if(vcCtrl instanceof cpr.controls.ComboBox){
        /**@type cpr.controls.ComboBox*/
        var vcCmb  = vcCtrl;
        var vaSeltVals = vcCmb.getSelection();
        var vaSeltLabs = [];
        
        if(vaSeltVals.length < 1) return;
        
        vaSeltVals.forEach(function(each){                   
            vaSeltLabs.push(each.label);   
        });
        
        vsReturnLabel = vaSeltLabs.toString();
         
    } else if(vcCtrl instanceof cpr.controls.DateInput){
        /**@type cpr.controls.DateInput*/
        var vcDti  = vcCtrl;
        
        if(ValueUtil.isNull(vcDti.value)) return;
        
        vsReturnLabel = vcDti.displayText;    
        
    } else if(vcCtrl instanceof cpr.controls.UDCBase){
       
        if(vcCtrl.type == "udc.cmn.cmnDateRangePicker"){
            var voEmbApp = vcCtrl.getEmbeddedAppInstance();
            var vsStartDate = voEmbApp.lookup("startDti").displayText;
            var vsEndDate = voEmbApp.lookup("endDti").displayText;
            
            if(ValueUtil.isNull(vsStartDate) || ValueUtil.isNull(vsEndDate)) return;
            
            vsReturnLabel = vsStartDate + " ~ " + vsEndDate;
        }        
    }
    
    app.lookup("optLabel").value = vsReturnLabel;
}
